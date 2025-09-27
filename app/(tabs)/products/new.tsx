"use client"

import { useEffect, useState } from "react"
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
  Dimensions,
  StatusBar,
} from "react-native"
import { router, useLocalSearchParams } from "expo-router"
import { z } from "zod"
import { buildApiEndpoint } from "@/config/api"
import { useAuth } from "@/hooks/useAuth"
import { Zap, Battery, Cpu, ArrowLeft, Image as ImageIcon, Shield } from "lucide-react-native"
import { LinearGradient } from "expo-linear-gradient"

const { width } = Dimensions.get("window")

const productSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  description: z.string().min(1, "La descripción es requerida"),
  price: z.number().min(0.01, "El precio debe ser mayor a 0"),
  category: z.enum(["protectores", "baterias", "componentes"], {
    errorMap: () => ({ message: "Categoría inválida" }),
  }),
  image: z.string().url("URL de imagen inválida").optional().or(z.literal("")),
})

type ProductForm = z.infer<typeof productSchema>

const categories = [
  { key: "protectores", label: "Protectores de Voltaje", icon: "zap" },
  { key: "baterias", label: "Baterías y UPS", icon: "battery" },
  { key: "componentes", label: "Componentes", icon: "cpu" }
]

export default function ProductScreen() {
  const { productId } = useLocalSearchParams<{ productId: string }>()
  const { token } = useAuth()
  const isEditing = Boolean(productId)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [form, setForm] = useState<ProductForm>({
    name: "",
    description: "",
    price: 0,
    category: "protectores",
    image: "",
  })
  const [errors, setErrors] = useState<Partial<Record<keyof ProductForm, string>>>({})

  useEffect(() => {
    if (productId) {
      fetchProduct()
    }
  }, [productId])

  const fetchProduct = async () => {
    try {
      setLoading(true)
      const response = await fetch(buildApiEndpoint(`/products/${productId}`))
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Error al cargar el producto")
      }

      setForm({
        name: data.data.name,
        description: data.data.description,
        price: data.data.price,
        category: data.data.category,
        image: data.data.image || "",
      })
    } catch (err) {
      Alert.alert("Error", err instanceof Error ? err.message : "Error al cargar el producto")
      router.back()
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    try {
      productSchema.parse(form)
      setSubmitting(true)

      const url = buildApiEndpoint(isEditing ? `/products/${productId}` : "/products")
      const method = isEditing ? "PUT" : "POST"

      const formData = { ...form }
      if (!formData.image) {
        delete formData.image
      }

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || `Error al ${isEditing ? "actualizar" : "crear"} el producto`)
      }

      router.back()
    } catch (error) {
      if (error instanceof z.ZodError) {
        const formattedErrors: Partial<Record<keyof ProductForm, string>> = {}
        error.errors.forEach((err) => {
          if (err.path[0]) {
            formattedErrors[err.path[0] as keyof ProductForm] = err.message
          }
        })
        setErrors(formattedErrors)
      } else {
        Alert.alert("Error", error instanceof Error ? error.message : "Error al procesar la solicitud")
      }
    } finally {
      setSubmitting(false)
    }
  }

  const getCategoryIcon = (iconType: string) => {
    switch (iconType) {
      case "zap":
        return <Zap size={20} color={form.category === "protectores" ? "#fff" : "#2389DA"} />
      case "battery":
        return <Battery size={20} color={form.category === "baterias" ? "#fff" : "#2389DA"} />
      case "cpu":
        return <Cpu size={20} color={form.category === "componentes" ? "#fff" : "#2389DA"} />
      default:
        return null
    }
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#0A2342" />
        <ActivityIndicator size="large" color="#2389DA" />
        <Text style={styles.loadingText}>Cargando producto...</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A2342" />
      <LinearGradient 
        colors={['#0A2342', '#126E82']} 
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft color="#fff" size={24} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>{isEditing ? "Editar Producto" : "Nuevo Producto"}</Text>
          <Text style={styles.headerSubtitle}>Gestiona tu inventario tecnológico</Text>
        </View>
        <View style={styles.headerIcons}>
          <Shield size={20} color="#FFFFFF" style={{marginRight: 8}} />
          <Zap size={20} color="#FFFFFF" />
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.form}>
          <View style={styles.formCard}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Nombre del Producto</Text>
              <View style={[styles.inputWrapper, errors.name && styles.inputError]}>
                <TextInput
                  style={styles.input}
                  value={form.name}
                  onChangeText={(text) => {
                    setForm((prev) => ({ ...prev, name: text }))
                    setErrors((prev) => ({ ...prev, name: undefined }))
                  }}
                  placeholder="Ej: Protector de Sobretensión Premium"
                  placeholderTextColor="#999"
                />
              </View>
              {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Descripción</Text>
              <View style={[styles.inputWrapper, styles.textAreaWrapper, errors.description && styles.inputError]}>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={form.description}
                  onChangeText={(text) => {
                    setForm((prev) => ({ ...prev, description: text }))
                    setErrors((prev) => ({ ...prev, description: undefined }))
                  }}
                  placeholder="Describe las características y beneficios del producto"
                  placeholderTextColor="#999"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>
              {errors.description && <Text style={styles.errorText}>{errors.description}</Text>}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Precio (USD)</Text>
              <View style={[styles.priceInputContainer, errors.price && styles.inputError]}>
                <Text style={styles.currencySymbol}>$</Text>
                <TextInput
                  style={styles.priceInput}
                  value={form.price.toString()}
                  onChangeText={(text) => {
                    const price = Number.parseFloat(text) || 0
                    setForm((prev) => ({ ...prev, price }))
                    setErrors((prev) => ({ ...prev, price: undefined }))
                  }}
                  placeholder="0.00"
                  placeholderTextColor="#999"
                  keyboardType="decimal-pad"
                />
              </View>
              {errors.price && <Text style={styles.errorText}>{errors.price}</Text>}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Categoría</Text>
              <View style={styles.categoryContainer}>
                {categories.map((category) => {
                  const isSelected = form.category === category.key
                  return (
                    <TouchableOpacity
                      key={category.key}
                      style={[styles.categoryButton, isSelected && styles.categoryButtonActive]}
                      onPress={() => {
                        setForm((prev) => ({ ...prev, category: category.key as any }))
                        setErrors((prev) => ({ ...prev, category: undefined }))
                      }}
                      activeOpacity={0.8}
                    >
                      {isSelected ? (
                        <LinearGradient
                          colors={['#2389DA', '#0A2342']}
                          style={styles.categoryButtonGradient}
                        >
                          {getCategoryIcon(category.icon)}
                          <Text style={styles.categoryButtonTextActive}>
                            {category.label}
                          </Text>
                        </LinearGradient>
                      ) : (
                        <View style={styles.categoryButtonContent}>
                          {getCategoryIcon(category.icon)}
                          <Text style={styles.categoryButtonText}>
                            {category.label}
                          </Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  )
                })}
              </View>
              {errors.category && <Text style={styles.errorText}>{errors.category}</Text>}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>URL de la imagen</Text>
              <View style={[styles.imageInputContainer, errors.image && styles.inputError]}>
                <ImageIcon size={20} color="#2389DA" style={styles.imageInputIcon} />
                <TextInput
                  style={styles.imageInput}
                  value={form.image}
                  onChangeText={(text) => {
                    setForm((prev) => ({ ...prev, image: text }))
                    setErrors((prev) => ({ ...prev, image: undefined }))
                  }}
                  placeholder="https://ejemplo.com/imagen.jpg"
                  placeholderTextColor="#999"
                  autoCapitalize="none"
                />
              </View>
              {errors.image && <Text style={styles.errorText}>{errors.image}</Text>}
            </View>

            {form.image && (
              <View style={styles.imagePreviewContainer}>
                <Text style={styles.label}>Vista previa</Text>
                <View style={styles.imagePreviewWrapper}>
                  <Image source={{ uri: form.image }} style={styles.imagePreview} />
                  <LinearGradient
                    colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.7)']}
                    style={styles.imageGradient}
                  />
                </View>
              </View>
            )}
          </View>

          <TouchableOpacity
            style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
            activeOpacity={0.8}
          >
            <LinearGradient 
              colors={['#2389DA', '#0A2342']} 
              style={styles.submitButtonGradient}
            >
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>
                  {isEditing ? "Actualizar Producto" : "Crear Producto"}
                </Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F7FA",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#0A2342',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
  },
  scrollView: {
    flex: 1,
  },
  form: {
    padding: 16,
    gap: 20,
    paddingBottom: 40,
  },
  formCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    gap: 20,
    shadowColor: '#0A2342',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  inputContainer: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0A2342",
    marginBottom: 4,
  },
  inputWrapper: {
    borderWidth: 1,
    borderColor: "#E1E8ED",
    borderRadius: 12,
    backgroundColor: "#F9FAFC",
  },
  input: {
    padding: 14,
    fontSize: 16,
    color: "#0A2342",
  },
  inputError: {
    borderColor: "#E53935",
    backgroundColor: "#FFEBEE",
  },
  textAreaWrapper: {
    height: 120,
  },
  textArea: {
    height: 120,
    textAlignVertical: "top",
  },
  priceInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E1E8ED",
    borderRadius: 12,
    backgroundColor: "#F9FAFC",
    overflow: "hidden",
  },
  currencySymbol: {
    paddingHorizontal: 14,
    fontSize: 18,
    fontWeight: "bold",
    color: "#2389DA",
  },
  priceInput: {
    flex: 1,
    padding: 14,
    fontSize: 16,
    color: "#0A2342",
  },
  imageInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E1E8ED",
    borderRadius: 12,
    backgroundColor: "#F9FAFC",
    overflow: "hidden",
  },
  imageInputIcon: {
    paddingHorizontal: 14,
  },
  imageInput: {
    flex: 1,
    padding: 14,
    fontSize: 16,
    color: "#0A2342",
  },
  errorText: {
    color: "#E53935",
    fontSize: 14,
    marginTop: 4,
  },
  categoryContainer: {
    gap: 12,
  },
  categoryButton: {
    height: 60,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#0A2342',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryButtonActive: {
    shadowColor: '#2389DA',
    shadowOpacity: 0.3,
    elevation: 4,
  },
  categoryButtonGradient: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    gap: 12,
  },
  categoryButtonContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    gap: 12,
    backgroundColor: "#F9FAFC",
    borderWidth: 1,
    borderColor: '#E1E8ED',
  },
  categoryButtonText: {
    color: "#2389DA",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  categoryButtonTextActive: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  imagePreviewContainer: {
    gap: 8,
  },
  imagePreviewWrapper: {
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E1E8ED",
    backgroundColor: "#F9FAFC",
    position: 'relative',
  },
  imagePreview: {
    width: "100%",
    height: 200,
    resizeMode: "cover",
  },
  imageGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 40,
  },
  submitButton: {
    borderRadius: 12,
    overflow: "hidden",
    marginTop: 10,
    shadowColor: '#2389DA',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  submitButtonGradient: {
    padding: 16,
    alignItems: "center",
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
})