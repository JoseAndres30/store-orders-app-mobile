"use client"

import { useState, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  ScrollView,
  Dimensions,
  StatusBar,
} from "react-native"
import { router } from "expo-router"
import { Plus, Pencil, Trash2, Tag, Zap, Battery, Cpu, Shield } from "lucide-react-native"
import { buildApiEndpoint } from "@/config/api"
import { useAuth } from "@/hooks/useAuth"
import { LinearGradient } from "expo-linear-gradient"

interface Product {
  _id: string
  name: string
  description: string
  price: number
  category: "protectores" | "baterias" | "componentes"
  image: string
}

const categories = [
  { key: "Todos", label: "Todos", icon: null },
  { key: "protectores", label: "Protectores", icon: "zap" },
  { key: "baterias", label: "Baterías", icon: "battery" },
  { key: "componentes", label: "Componentes", icon: "cpu" }
]

const { width } = Dimensions.get("window")

export default function ProductsScreen() {
  const [products, setProducts] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [selectedCategory, setSelectedCategory] = useState("Todos")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { user, token } = useAuth()

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch(buildApiEndpoint("/products"))
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Error al cargar los productos")
      }

      setProducts(data.data)
      setFilteredProducts(data.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar los productos")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user?.role === "admin") {
      fetchProducts()
    } else {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (selectedCategory === "Todos") {
      setFilteredProducts(products)
    } else {
      setFilteredProducts(products.filter((product) => product.category === selectedCategory))
    }
  }, [selectedCategory, products])

  const handleDelete = async (id: string) => {
    Alert.alert("Confirmar eliminación", "¿Estás seguro de que quieres eliminar este producto?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          try {
            const response = await fetch(buildApiEndpoint(`/products/${id}`), {
              method: "DELETE",
              headers: {
                Authorization: `Bearer ${token}`,
              },
            })

            const data = await response.json()

            if (!response.ok) {
              throw new Error(data.message || "Error al eliminar el producto")
            }

            setProducts((prev) => prev.filter((product) => product._id !== id))
          } catch (err) {
            Alert.alert("Error", err instanceof Error ? err.message : "Error al eliminar el producto")
          }
        },
      },
    ])
  }

  const getCategoryIcon = (iconType: string | null) => {
    switch (iconType) {
      case "zap":
        return <Zap size={16} color="#fff" />
      case "battery":
        return <Battery size={16} color="#fff" />
      case "cpu":
        return <Cpu size={16} color="#fff" />
      default:
        return <Tag size={16} color="#fff" />
    }
  }

  const renderCategoryButton = (category: typeof categories[0]) => {
    const isSelected = selectedCategory === category.key
    
    return (
      <TouchableOpacity
        key={category.key}
        style={[styles.categoryButton, isSelected && styles.categoryButtonActive]}
        onPress={() => setSelectedCategory(category.key)}
        activeOpacity={0.8}
      >
        {isSelected ? (
          <LinearGradient
            colors={['#2389DA', '#0A2342']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.categoryButtonGradient}
          >
            {category.icon && getCategoryIcon(category.icon)}
            <Text style={styles.categoryButtonTextActive}>
              {category.label}
            </Text>
          </LinearGradient>
        ) : (
          <View style={styles.categoryButtonContent}>
            {category.icon && (
              <View style={styles.categoryIconContainer}>
                {getCategoryIcon(category.icon)}
              </View>
            )}
            <Text style={styles.categoryButtonText}>
              {category.label}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    )
  }

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => router.push({ pathname: "/products/new", params: { productId: item._id } })}
      activeOpacity={0.9}
    >
      <View style={styles.cardContent}>
        <View style={styles.imageContainer}>
          <Image source={{ uri: item.image }} style={styles.productImage} />
          <LinearGradient colors={["rgba(0,0,0,0)", "rgba(0,0,0,0.7)"]} style={styles.imageGradient} />
          <View style={styles.categoryBadge}>
            {getCategoryIcon(item.category === "protectores" ? "zap" : item.category === "baterias" ? "battery" : "cpu")}
            <Text style={styles.categoryBadgeText}>{item.category}</Text>
          </View>
        </View>
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.productPrice}>${item.price.toFixed(2)}</Text>
          <Text style={styles.productDescription} numberOfLines={2}>
            {item.description}
          </Text>
        </View>
      </View>
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={(e) => {
            e.stopPropagation();
            router.push({ pathname: "/products/new", params: { productId: item._id } });
          }}
        >
          <LinearGradient
            colors={['#2389DA', '#0A2342']}
            style={styles.actionButtonGradient}
          >
            <Pencil size={18} color="#fff" />
            <Text style={styles.actionButtonText}>Editar</Text>
          </LinearGradient>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.deleteButton} 
          onPress={(e) => {
            e.stopPropagation();
            handleDelete(item._id);
          }}
        >
          <LinearGradient
            colors={['#F44336', '#D32F2F']}
            style={styles.actionButtonGradient}
          >
            <Trash2 size={18} color="#fff" />
            <Text style={styles.actionButtonText}>Eliminar</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  )

  if (!user || user.role !== "admin") {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0A2342" />
        <LinearGradient 
          colors={['#0A2342', '#126E82']} 
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.header}
        >
          <View>
            <Text style={styles.headerTitle}>Productos</Text>
            <Text style={styles.headerSubtitle}>Gestiona tu inventario tecnológico</Text>
          </View>
          <View style={styles.headerIcons}>
            <Shield size={20} color="#FFFFFF" style={{marginRight: 8}} />
            <Zap size={20} color="#FFFFFF" />
          </View>
        </LinearGradient>
        
        <View style={styles.centerContainer}>
          <Text style={styles.message}>No tienes permisos para acceder a esta sección</Text>
        </View>
      </View>
    )
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0A2342" />
        <LinearGradient 
          colors={['#0A2342', '#126E82']} 
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.header}
        >
          <View>
            <Text style={styles.headerTitle}>Productos</Text>
            <Text style={styles.headerSubtitle}>Gestiona tu inventario tecnológico</Text>
          </View>
          <View style={styles.headerIcons}>
            <Shield size={20} color="#FFFFFF" style={{marginRight: 8}} />
            <Zap size={20} color="#FFFFFF" />
          </View>
        </LinearGradient>
        
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#2389DA" />
          <Text style={styles.loadingText}>Cargando productos...</Text>
        </View>
      </View>
    )
  }

  if (error) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0A2342" />
        <LinearGradient 
          colors={['#0A2342', '#126E82']} 
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.header}
        >
          <View>
            <Text style={styles.headerTitle}>Productos</Text>
            <Text style={styles.headerSubtitle}>Gestiona tu inventario tecnológico</Text>
          </View>
          <View style={styles.headerIcons}>
            <Shield size={20} color="#FFFFFF" style={{marginRight: 8}} />
            <Zap size={20} color="#FFFFFF" />
          </View>
        </LinearGradient>
        
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchProducts}>
            <LinearGradient
              colors={['#2389DA', '#0A2342']}
              style={styles.retryButtonGradient}
            >
              <Text style={styles.retryButtonText}>Reintentar</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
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
        <View>
          <Text style={styles.headerTitle}>Productos</Text>
          <Text style={styles.headerSubtitle}>Gestiona tu inventario tecnológico</Text>
        </View>
        <View style={styles.headerIcons}>
          <Shield size={20} color="#FFFFFF" style={{marginRight: 8}} />
          <Zap size={20} color="#FFFFFF" />
        </View>
      </LinearGradient>

      <View style={styles.categoriesWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesContainer}
          contentContainerStyle={styles.categoriesContent}
        >
          {categories.map(renderCategoryButton)}
        </ScrollView>
      </View>

      {filteredProducts.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Image 
            source={{ uri: 'https://cdn-icons-png.flaticon.com/512/3126/3126649.png' }} 
            style={styles.emptyImage} 
          />
          <Text style={styles.emptyTitle}>No hay productos</Text>
          <Text style={styles.emptyText}>No hay productos en esta categoría</Text>
          <TouchableOpacity style={styles.emptyButton} onPress={() => router.push("/products/new")}>
            <LinearGradient
              colors={['#2389DA', '#0A2342']}
              style={styles.emptyButtonGradient}
            >
              <Text style={styles.emptyButtonText}>Agregar producto</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          renderItem={renderProduct}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContainer}
          refreshing={loading}
          onRefresh={fetchProducts}
          showsVerticalScrollIndicator={false}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => router.push("/products/new")}>
        <LinearGradient colors={['#2389DA', '#0A2342']} style={styles.fabGradient}>
          <Plus color="#fff" size={24} />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  header: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 30,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.8)",
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoriesWrapper: {
    backgroundColor: "#fff",
    paddingVertical: 20,
    marginTop: 16,
    marginBottom: 8,
    borderRadius: 20,
    marginHorizontal: 16,
    shadowColor: '#0A2342',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  categoriesContainer: {
    flexGrow: 0,
  },
  categoriesContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  categoryButton: {
    minWidth: 120,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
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
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryButtonContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    gap: 8,
    backgroundColor: "#F5F7FA",
    borderWidth: 1,
    borderColor: '#E1E8ED',
  },
  categoryIconContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#2389DA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryButtonText: {
    fontSize: 14,
    color: "#0A2342",
    fontWeight: "600",
  },
  categoryButtonTextActive: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  message: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#0A2342',
  },
  errorText: {
    color: "#E53935",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 16,
  },
  retryButton: {
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  retryButtonGradient: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  listContainer: {
    padding: 16,
    paddingBottom: 80,
    gap: 16,
  },
  productCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: '#0A2342',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardContent: {
    flexDirection: "column",
  },
  imageContainer: {
    position: "relative",
    height: 180,
  },
  productImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  imageGradient: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 60,
  },
  categoryBadge: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: "rgba(10, 35, 66, 0.8)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  categoryBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  productInfo: {
    padding: 16,
  },
  productName: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
    color: "#0A2342",
  },
  productPrice: {
    fontSize: 20,
    fontWeight: "700",
    color: "#2389DA",
    marginBottom: 8,
  },
  productDescription: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: "row",
    padding: 12,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "#F0F4F8",
    backgroundColor: "#FAFBFC",
  },
  editButton: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    overflow: 'hidden',
  },
  deleteButton: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    overflow: 'hidden',
  },
  actionButtonGradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    height: 44,
  },
  actionButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: "hidden",
    shadowColor: '#2389DA',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  fabGradient: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyImage: {
    width: 120,
    height: 120,
    marginBottom: 20,
    opacity: 0.7,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0A2342',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    marginBottom: 16,
    textAlign: 'center',
  },
  emptyButton: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#2389DA',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  emptyButtonGradient: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
})