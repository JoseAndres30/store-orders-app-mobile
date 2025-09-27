"use client"

import { useState, useEffect, useRef } from "react"
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Animated,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  ScrollView,
  Alert,
  Dimensions,
} from "react-native"
import { Link, router } from "expo-router"
import { Lock, Mail, User, Eye, EyeOff, Shield, ArrowRight, ChevronLeft, UserPlus } from "lucide-react-native"
import { z } from "zod"
import { buildApiEndpoint } from "@/config/api"
import { LinearGradient } from "expo-linear-gradient"
import { BlurView } from "expo-blur"

const { width, height } = Dimensions.get("window")

const registerSchema = z
  .object({
    name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
    email: z.string().email("Correo electrónico inválido"),
    password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  })

type RegisterForm = z.infer<typeof registerSchema>

export default function Register() {
  const [form, setForm] = useState<RegisterForm>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  })
  const [errors, setErrors] = useState<Partial<RegisterForm>>({})
  const [apiError, setApiError] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(50)).current
  const scaleAnim = useRef(new Animated.Value(0.9)).current
  const pulseAnim = useRef(new Animated.Value(1)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
    ]).start()

    // Pulse animation for logo
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ]),
    )
    pulse.start()

    return () => pulse.stop()
  }, [])

  const handleRegister = async () => {
    try {
      registerSchema.parse(form)
      setApiError("")
      setIsLoading(true)

      const response = await fetch(buildApiEndpoint("/auth/register"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
        }),
      })

      const data = await response.json()
      setIsLoading(false)

      if (!response.ok) {
        setApiError(data.message || "Error al registrar usuario")
        return
      }

      if (data.success) {
        Alert.alert("¡Registro exitoso!", "Tu cuenta ha sido creada correctamente. Ahora puedes iniciar sesión.", [
          {
            text: "Iniciar Sesión",
            onPress: () => router.replace("/login"),
          },
        ])
      } else {
        setApiError(data.message || "Error al registrar usuario")
      }
    } catch (error) {
      setIsLoading(false)
      if (error instanceof z.ZodError) {
        const formattedErrors: Partial<RegisterForm> = {}
        error.errors.forEach((err) => {
          if (err.path[0]) {
            formattedErrors[err.path[0] as keyof RegisterForm] = err.message
          }
        })
        setErrors(formattedErrors)
      } else {
        setApiError("Error al conectar con el servidor")
      }
    }
  }

  const goBack = () => {
    router.back()
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* Animated Background */}
      <View style={styles.backgroundContainer}>
        <LinearGradient colors={["#0F0F23", "#1A1A2E", "#16213E"]} style={styles.backgroundGradient} />

        {/* Floating Elements */}
        <Animated.View style={[styles.floatingElement, styles.element1, { opacity: fadeAnim }]} />
        <Animated.View style={[styles.floatingElement, styles.element2, { opacity: fadeAnim }]} />
        <Animated.View style={[styles.floatingElement, styles.element3, { opacity: fadeAnim }]} />
        <Animated.View style={[styles.floatingElement, styles.element4, { opacity: fadeAnim }]} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <TouchableOpacity style={styles.backButton} onPress={goBack} activeOpacity={0.8}>
            <LinearGradient
              colors={["rgba(255,255,255,0.2)", "rgba(255,255,255,0.1)"]}
              style={styles.backButtonGradient}
            >
              <ChevronLeft size={24} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>

          <Animated.View
            style={[
              styles.header,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
              },
            ]}
          >
            <Animated.View style={[styles.logoContainer, { transform: [{ scale: pulseAnim }] }]}>
              <LinearGradient colors={["#667eea", "#764ba2"]} style={styles.logoGradient}>
                <UserPlus size={36} color="#fff" />
              </LinearGradient>
              <View style={styles.logoGlow} />
            </Animated.View>

            <Text style={styles.title}>Crear Cuenta</Text>
            <Text style={styles.subtitle}>Únete a la innovación tecnológica</Text>

            <View style={styles.decorativeLine}>
              <LinearGradient
                colors={["transparent", "#667eea", "transparent"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.line}
              />
            </View>
          </Animated.View>

          <Animated.View
            style={[
              styles.formContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <BlurView intensity={20} style={styles.blurContainer}>
              <LinearGradient colors={["rgba(255,255,255,0.1)", "rgba(255,255,255,0.05)"]} style={styles.formGradient}>
                {apiError ? (
                  <Animated.View style={styles.errorContainer}>
                    <LinearGradient colors={["#ff6b6b", "#ee5a52"]} style={styles.errorGradient}>
                      <Text style={styles.apiErrorText}>{apiError}</Text>
                    </LinearGradient>
                  </Animated.View>
                ) : null}

                <View style={styles.form}>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Nombre completo</Text>
                    <View style={[styles.inputWrapper, errors.name ? styles.inputError : null]}>
                      <View style={styles.inputIconContainer}>
                        <User size={20} color="#667eea" />
                      </View>
                      <TextInput
                        style={styles.input}
                        placeholder="Tu nombre"
                        placeholderTextColor="rgba(255, 255, 255, 0.4)"
                        autoCapitalize="words"
                        value={form.name}
                        onChangeText={(text) => {
                          setForm((prev) => ({ ...prev, name: text }))
                          setErrors((prev) => ({ ...prev, name: undefined }))
                        }}
                      />
                    </View>
                    {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Email</Text>
                    <View style={[styles.inputWrapper, errors.email ? styles.inputError : null]}>
                      <View style={styles.inputIconContainer}>
                        <Mail size={20} color="#667eea" />
                      </View>
                      <TextInput
                        style={styles.input}
                        placeholder="tu@email.com"
                        placeholderTextColor="rgba(255, 255, 255, 0.4)"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={form.email}
                        onChangeText={(text) => {
                          setForm((prev) => ({ ...prev, email: text }))
                          setErrors((prev) => ({ ...prev, email: undefined }))
                        }}
                      />
                    </View>
                    {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Contraseña</Text>
                    <View style={[styles.inputWrapper, errors.password ? styles.inputError : null]}>
                      <View style={styles.inputIconContainer}>
                        <Lock size={20} color="#667eea" />
                      </View>
                      <TextInput
                        style={styles.input}
                        placeholder="••••••••"
                        placeholderTextColor="rgba(255, 255, 255, 0.4)"
                        secureTextEntry={!showPassword}
                        value={form.password}
                        onChangeText={(text) => {
                          setForm((prev) => ({ ...prev, password: text }))
                          setErrors((prev) => ({ ...prev, password: undefined }))
                        }}
                      />
                      <TouchableOpacity style={styles.eyeButton} onPress={() => setShowPassword(!showPassword)}>
                        {showPassword ? (
                          <EyeOff size={20} color="rgba(255, 255, 255, 0.6)" />
                        ) : (
                          <Eye size={20} color="rgba(255, 255, 255, 0.6)" />
                        )}
                      </TouchableOpacity>
                    </View>
                    {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Confirmar contraseña</Text>
                    <View style={[styles.inputWrapper, errors.confirmPassword ? styles.inputError : null]}>
                      <View style={styles.inputIconContainer}>
                        <Lock size={20} color="#667eea" />
                      </View>
                      <TextInput
                        style={styles.input}
                        placeholder="••••••••"
                        placeholderTextColor="rgba(255, 255, 255, 0.4)"
                        secureTextEntry={!showConfirmPassword}
                        value={form.confirmPassword}
                        onChangeText={(text) => {
                          setForm((prev) => ({ ...prev, confirmPassword: text }))
                          setErrors((prev) => ({ ...prev, confirmPassword: undefined }))
                        }}
                      />
                      <TouchableOpacity
                        style={styles.eyeButton}
                        onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={20} color="rgba(255, 255, 255, 0.6)" />
                        ) : (
                          <Eye size={20} color="rgba(255, 255, 255, 0.6)" />
                        )}
                      </TouchableOpacity>
                    </View>
                    {errors.confirmPassword && <Text style={styles.errorText}>{errors.confirmPassword}</Text>}
                  </View>

                  <TouchableOpacity
                    style={[styles.button, isLoading && styles.buttonLoading]}
                    onPress={handleRegister}
                    disabled={isLoading}
                    activeOpacity={0.8}
                  >
                    <LinearGradient colors={["#667eea", "#764ba2"]} style={styles.buttonGradient}>
                      <Text style={styles.buttonText}>{isLoading ? "Creando cuenta..." : "Crear Cuenta"}</Text>
                      {!isLoading && <ArrowRight size={20} color="#fff" style={styles.buttonIcon} />}
                    </LinearGradient>
                  </TouchableOpacity>

                  <View style={styles.securityNote}>
                    <Shield size={16} color="#667eea" />
                    <Text style={styles.securityText}>Datos protegidos con encriptación</Text>
                  </View>

                  <View style={styles.loginContainer}>
                    <Text style={styles.loginText}>¿Ya tienes cuenta? </Text>
                    <Link href="/login" style={styles.loginLink}>
                      Iniciar sesión
                    </Link>
                  </View>
                </View>
              </LinearGradient>
            </BlurView>
          </Animated.View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundContainer: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
  backgroundGradient: {
    flex: 1,
  },
  floatingElement: {
    position: "absolute",
    borderRadius: 100,
  },
  element1: {
    width: 180,
    height: 180,
    backgroundColor: "rgba(102, 126, 234, 0.1)",
    top: -40,
    right: -40,
  },
  element2: {
    width: 120,
    height: 120,
    backgroundColor: "rgba(118, 75, 162, 0.1)",
    bottom: 150,
    left: -20,
  },
  element3: {
    width: 80,
    height: 80,
    backgroundColor: "rgba(102, 126, 234, 0.05)",
    top: height * 0.25,
    right: 30,
  },
  element4: {
    width: 60,
    height: 60,
    backgroundColor: "rgba(118, 75, 162, 0.08)",
    top: height * 0.6,
    left: 40,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
    paddingTop: 80,
    paddingBottom: 40,
  },
  backButton: {
    position: "absolute",
    top: 50,
    left: 24,
    zIndex: 10,
    borderRadius: 20,
    overflow: "hidden",
  },
  backButtonGradient: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 32,
  },
  logoContainer: {
    position: "relative",
    marginBottom: 20,
  },
  logoGradient: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#667eea",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  logoGlow: {
    position: "absolute",
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "rgba(102, 126, 234, 0.2)",
    top: -20,
    left: -20,
    zIndex: -1,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 8,
    textAlign: "center",
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 15,
    color: "rgba(255, 255, 255, 0.7)",
    textAlign: "center",
    marginBottom: 16,
  },
  decorativeLine: {
    width: "50%",
    height: 2,
    marginTop: 8,
  },
  line: {
    flex: 1,
    height: "100%",
  },
  formContainer: {
    borderRadius: 24,
    overflow: "hidden",
    marginBottom: 20,
  },
  blurContainer: {
    borderRadius: 24,
    overflow: "hidden",
  },
  formGradient: {
    padding: 28,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  errorContainer: {
    marginBottom: 16,
    borderRadius: 12,
    overflow: "hidden",
  },
  errorGradient: {
    padding: 14,
    alignItems: "center",
  },
  form: {
    gap: 16,
  },
  inputContainer: {
    marginBottom: 4,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#fff",
    marginBottom: 6,
    marginLeft: 4,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    overflow: "hidden",
  },
  inputError: {
    borderColor: "#ff6b6b",
    borderWidth: 2,
  },
  inputIconContainer: {
    width: 46,
    height: 52,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(102, 126, 234, 0.1)",
  },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    height: 52,
    fontSize: 15,
    color: "#fff",
  },
  eyeButton: {
    width: 46,
    height: 52,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    color: "#ff6b6b",
    fontSize: 11,
    marginTop: 4,
    marginLeft: 4,
  },
  apiErrorText: {
    color: "#fff",
    fontSize: 13,
    textAlign: "center",
    fontWeight: "500",
  },
  button: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 8,
    shadowColor: "#667eea",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  buttonGradient: {
    height: 52,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  buttonLoading: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
    marginRight: 6,
  },
  buttonIcon: {
    marginLeft: 4,
  },
  securityNote: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
  },
  securityText: {
    color: "rgba(255, 255, 255, 0.6)",
    fontSize: 11,
    marginLeft: 6,
    textAlign: "center",
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  loginText: {
    color: "rgba(255, 255, 255, 0.7)",
    fontSize: 13,
  },
  loginLink: {
    color: "#667eea",
    fontSize: 13,
    fontWeight: "600",
  },
})
