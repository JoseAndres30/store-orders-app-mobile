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
  Dimensions,
} from "react-native"
import { Link, router } from "expo-router"
import { Lock, Mail, Eye, EyeOff, Zap, Shield, ArrowRight } from "lucide-react-native"
import { z } from "zod"
import { useAuth } from "@/hooks/useAuth"
import { buildApiEndpoint } from "@/config/api"
import { LinearGradient } from "expo-linear-gradient"
import { BlurView } from "expo-blur"

const { width, height } = Dimensions.get("window")

const loginSchema = z.object({
  email: z.string().email("Correo electrónico inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
})

type LoginForm = z.infer<typeof loginSchema>

export default function Login() {
  const { login } = useAuth()
  const [form, setForm] = useState<LoginForm>({
    email: "",
    password: "",
  })
  const [errors, setErrors] = useState<Partial<LoginForm>>({})
  const [apiError, setApiError] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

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

  const handleLogin = async () => {
    try {
      loginSchema.parse(form)
      setApiError("")
      setIsLoading(true)

      const response = await fetch(buildApiEndpoint("/auth/login"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      })

      const data = await response.json()
      setIsLoading(false)

      if (!response.ok) {
        setApiError(data.message || "Error al iniciar sesión")
        return
      }

      if (data.success) {
        login(data.user, data.token)
        router.replace("/(tabs)")
      } else {
        setApiError(data.message || "Error al iniciar sesión")
      }
    } catch (error) {
      setIsLoading(false)
      if (error instanceof z.ZodError) {
        const formattedErrors: Partial<LoginForm> = {}
        error.errors.forEach((err) => {
          if (err.path[0]) {
            formattedErrors[err.path[0] as keyof LoginForm] = err.message
          }
        })
        setErrors(formattedErrors)
      } else {
        setApiError("Error al conectar con el servidor")
      }
    }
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
      </View>

      <View style={styles.content}>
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
              <Zap size={40} color="#fff" />
            </LinearGradient>
            <View style={styles.logoGlow} />
          </Animated.View>

          <Text style={styles.title}>JVTRONIC</Text>
          <Text style={styles.subtitle}>Bienvenido de vuelta</Text>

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

                <TouchableOpacity
                  style={[styles.button, isLoading && styles.buttonLoading]}
                  onPress={handleLogin}
                  disabled={isLoading}
                  activeOpacity={0.8}
                >
                  <LinearGradient colors={["#667eea", "#764ba2"]} style={styles.buttonGradient}>
                    <Text style={styles.buttonText}>{isLoading ? "Iniciando..." : "Iniciar Sesión"}</Text>
                    {!isLoading && <ArrowRight size={20} color="#fff" style={styles.buttonIcon} />}
                  </LinearGradient>
                </TouchableOpacity>

                <View style={styles.securityNote}>
                  <Shield size={16} color="#667eea" />
                  <Text style={styles.securityText}>Conexión segura</Text>
                </View>

                <View style={styles.registerContainer}>
                  <Text style={styles.registerText}>¿No tienes cuenta? </Text>
                  <Link href="/register" style={styles.registerLink}>
                    Crear cuenta
                  </Link>
                </View>
              </View>
            </LinearGradient>
          </BlurView>
        </Animated.View>
      </View>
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
    width: 200,
    height: 200,
    backgroundColor: "rgba(102, 126, 234, 0.1)",
    top: -50,
    right: -50,
  },
  element2: {
    width: 150,
    height: 150,
    backgroundColor: "rgba(118, 75, 162, 0.1)",
    bottom: 100,
    left: -30,
  },
  element3: {
    width: 100,
    height: 100,
    backgroundColor: "rgba(102, 126, 234, 0.05)",
    top: height * 0.3,
    right: 20,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
    paddingTop: 60,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  logoContainer: {
    position: "relative",
    marginBottom: 24,
  },
  logoGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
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
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(102, 126, 234, 0.2)",
    top: -20,
    left: -20,
    zIndex: -1,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 8,
    textAlign: "center",
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.7)",
    textAlign: "center",
    marginBottom: 20,
  },
  decorativeLine: {
    width: "60%",
    height: 2,
    marginTop: 10,
  },
  line: {
    flex: 1,
    height: "100%",
  },
  formContainer: {
    borderRadius: 24,
    overflow: "hidden",
  },
  blurContainer: {
    borderRadius: 24,
    overflow: "hidden",
  },
  formGradient: {
    padding: 32,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  errorContainer: {
    marginBottom: 20,
    borderRadius: 12,
    overflow: "hidden",
  },
  errorGradient: {
    padding: 16,
    alignItems: "center",
  },
  form: {
    gap: 20,
  },
  inputContainer: {
    marginBottom: 4,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
    marginBottom: 8,
    marginLeft: 4,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    overflow: "hidden",
  },
  inputError: {
    borderColor: "#ff6b6b",
    borderWidth: 2,
  },
  inputIconContainer: {
    width: 50,
    height: 56,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(102, 126, 234, 0.1)",
  },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    height: 56,
    fontSize: 16,
    color: "#fff",
  },
  eyeButton: {
    width: 50,
    height: 56,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    color: "#ff6b6b",
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  apiErrorText: {
    color: "#fff",
    fontSize: 14,
    textAlign: "center",
    fontWeight: "500",
  },
  button: {
    borderRadius: 16,
    overflow: "hidden",
    marginTop: 8,
    shadowColor: "#667eea",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  buttonGradient: {
    height: 56,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  buttonLoading: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginRight: 8,
  },
  buttonIcon: {
    marginLeft: 4,
  },
  securityNote: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  securityText: {
    color: "rgba(255, 255, 255, 0.6)",
    fontSize: 12,
    marginLeft: 6,
  },
  registerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 24,
  },
  registerText: {
    color: "rgba(255, 255, 255, 0.7)",
    fontSize: 14,
  },
  registerLink: {
    color: "#667eea",
    fontSize: 14,
    fontWeight: "600",
  },
})
