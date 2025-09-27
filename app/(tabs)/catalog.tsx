"use client"

import { useState, useEffect, useCallback } from "react"
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Modal,
  TextInput,
  ActivityIndicator,
  Alert,
  ScrollView,
  Linking,
  StatusBar,
  RefreshControl,
} from "react-native"
import { ShoppingCart, Tag, Zap, Shield, X, Check, Info } from "lucide-react-native"
import { buildApiEndpoint } from "@/config/api"
import { useAuth } from "@/hooks/useAuth"
import { useCart } from "@/hooks/useCart"
import { LinearGradient } from "expo-linear-gradient"

interface Product {
  _id: string
  name: string
  description: string
  price: number
  category: string
  image: string
}

const categories = ["Todos", "protectores", "baterias", "componentes"]

const WHATSAPP_NUMBER = "+584245797081"

export default function CatalogScreen() {
  const { user, token } = useAuth()
  const { items, addItem, removeItem, updateQuantity, clearCart, getTotal } = useCart()
  const [products, setProducts] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [selectedCategory, setSelectedCategory] = useState("Todos")
  const [isCartVisible, setIsCartVisible] = useState(false)
  const [orderDescription, setOrderDescription] = useState("")
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [isQuantityModalVisible, setIsQuantityModalVisible] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [currentOrderId, setCurrentOrderId] = useState<string>("")
  const [showProductDetails, setShowProductDetails] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    fetchProducts()
  }, [])

  useEffect(() => {
    if (selectedCategory === "Todos") {
      setFilteredProducts(products)
    } else {
      setFilteredProducts(products.filter((product) => product.category === selectedCategory))
    }
  }, [selectedCategory, products])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch(buildApiEndpoint("/products"))
      const data = await response.json()
      if (data.success) {
        setProducts(data.data)
        setFilteredProducts(data.data)
      } else {
        throw new Error(data.message)
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Error al cargar los productos")
    } finally {
      setLoading(false)
    }
  }

  const resetView = useCallback(() => {
    setSelectedCategory("Todos")
    setOrderDescription("")
    setSelectedProduct(null)
    setQuantity(1)
    setIsCartVisible(false)
    setIsQuantityModalVisible(false)
    setShowPaymentModal(false)
    setShowProductDetails(false)
    setCurrentOrderId("")
    setError(null)
  }, [])

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    resetView()
    await fetchProducts()
    setRefreshing(false)
  }, [resetView])

  const handleAddToCart = (product: Product) => {
    setSelectedProduct(product)
    setQuantity(1)
    setIsQuantityModalVisible(true)
  }

  const confirmAddToCart = () => {
    if (selectedProduct) {
      addItem(selectedProduct, quantity)
    }
    setIsQuantityModalVisible(false)
    setSelectedProduct(null)
    setQuantity(1)
  }

  const handleProductPress = (product: Product) => {
    setSelectedProduct(product)
    setShowProductDetails(true)
  }

  const handleWhatsAppPress = () => {
    const message = `¡Hola! Quiero realizar el pago de mi orden #${currentOrderId}`
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
    Linking.openURL(whatsappUrl)
    setShowPaymentModal(false)
  }

  const handleSubmitOrder = async () => {
    if (!user) {
      Alert.alert("Error", "Debes iniciar sesión para realizar un pedido")
      return
    }

    if (items.length === 0) {
      Alert.alert("Error", "El carrito está vacío")
      return
    }

    try {
      setIsSubmitting(true)
      const response = await fetch(buildApiEndpoint("/orders"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: items.map((item) => ({
            product: item._id,
            quantity: item.quantity,
            price: item.price,
          })),
          total: getTotal(),
          description: orderDescription,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setCurrentOrderId(data.data._id)
        clearCart()
        setIsCartVisible(false)
        setOrderDescription("")
        setShowPaymentModal(true)
      } else {
        throw new Error(data.message)
      }
    } catch (error) {
      Alert.alert("Error", error instanceof Error ? error.message : "Error al procesar el pedido")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#0A2342" />
        <ActivityIndicator size="large" color="#2389DA" />
        <Text style={styles.loadingText}>Cargando productos...</Text>
      </View>
    )
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#0A2342" />
        <Info size={48} color="#FF6B6B" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchProducts}>
          <Text style={styles.retryButtonText}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    )
  }

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity style={styles.productCard} onPress={() => handleProductPress(item)} activeOpacity={0.9}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: item.image }} style={styles.productImage} />
        <LinearGradient colors={["rgba(0,0,0,0)", "rgba(0,0,0,0.7)"]} style={styles.imageGradient} />
        <View style={styles.categoryBadge}>
          <Tag size={12} color="#fff" />
          <Text style={styles.categoryText}>{item.category}</Text>
        </View>
      </View>
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.productDescription} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={styles.footer}>
          <View style={styles.priceContainer}>
            <Text style={styles.priceLabel}>Precio</Text>
            <Text style={styles.productPrice}>${item.price.toFixed(2)}</Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={(e) => {
              e.stopPropagation()
              handleAddToCart(item)
            }}
          >
            <Text style={styles.addButtonText}>Agregar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  )

  const renderCartItem = ({ item }: { item: (typeof items)[0] }) => (
    <View style={styles.cartItem}>
      <Image source={{ uri: item.image }} style={styles.cartItemImage} />
      <View style={styles.cartItemInfo}>
        <Text style={styles.cartItemName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.cartItemPrice}>${(item.price * item.quantity).toFixed(2)}</Text>
        <View style={styles.quantityContainer}>
          <TouchableOpacity
            onPress={() => updateQuantity(item._id, item.quantity - 1)}
            style={[styles.quantityButton, styles.quantityButtonMinus]}
            disabled={item.quantity <= 1}
          >
            <Text style={styles.quantityButtonText}>-</Text>
          </TouchableOpacity>
          <Text style={styles.quantity}>{item.quantity}</Text>
          <TouchableOpacity
            onPress={() => updateQuantity(item._id, item.quantity + 1)}
            style={[styles.quantityButton, styles.quantityButtonPlus]}
          >
            <Text style={styles.quantityButtonText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>
      <TouchableOpacity onPress={() => removeItem(item._id)} style={styles.removeButton}>
        <X size={16} color="#fff" />
      </TouchableOpacity>
    </View>
  )

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A2342" />
      <LinearGradient colors={["#0A2342", "#126E82"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Catálogo Tecnológico</Text>
          <Text style={styles.headerSubtitle}>Productos eléctricos de alta calidad</Text>
        </View>
        <View style={styles.headerIcons}>
          <Shield size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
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
          {categories.map((category) => (
            <TouchableOpacity
              key={category}
              style={[styles.categoryButton, selectedCategory === category && styles.categoryButtonActive]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text
                style={[styles.categoryButtonText, selectedCategory === category && styles.categoryButtonTextActive]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredProducts}
        renderItem={renderProduct}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.productList}
        showsVerticalScrollIndicator={false}
        numColumns={2}
        columnWrapperStyle={styles.productRow}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#2389DA"]}
            tintColor="#2389DA"
            title="Desliza para actualizar"
            titleColor="#666"
            progressBackgroundColor="#fff"
          />
        }
      />

      <View style={styles.cartButtonContainer}>
        <TouchableOpacity style={styles.cartButton} onPress={() => setIsCartVisible(true)} activeOpacity={0.9}>
          <LinearGradient colors={["#2389DA", "#0A2342"]} style={styles.cartButtonGradient}>
            <ShoppingCart color="#fff" size={24} />
          </LinearGradient>
          {items.length > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{items.length}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Quantity Modal */}
      <Modal
        visible={isQuantityModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsQuantityModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Seleccionar cantidad</Text>
            <View style={styles.quantityModalContainer}>
              <TouchableOpacity
                onPress={() => setQuantity((prev) => Math.max(1, prev - 1))}
                style={[styles.quantityModalButton, styles.quantityButtonMinus]}
                disabled={quantity <= 1}
              >
                <Text style={styles.quantityButtonText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.quantityModalValue}>{quantity}</Text>
              <TouchableOpacity
                onPress={() => setQuantity((prev) => prev + 1)}
                style={[styles.quantityModalButton, styles.quantityButtonPlus]}
              >
                <Text style={styles.quantityButtonText}>+</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setIsQuantityModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.confirmButton]} onPress={confirmAddToCart}>
                <Text style={styles.confirmButtonText}>Agregar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Product Details Modal */}
      <Modal
        visible={showProductDetails}
        transparent
        animationType="slide"
        onRequestClose={() => setShowProductDetails(false)}
      >
        <View style={styles.productDetailsContainer}>
          <TouchableOpacity style={styles.closeDetailsButton} onPress={() => setShowProductDetails(false)}>
            <X size={24} color="#0A2342" />
          </TouchableOpacity>

          {selectedProduct && (
            <ScrollView style={styles.productDetailsScroll}>
              <Image source={{ uri: selectedProduct.image }} style={styles.productDetailsImage} />

              <View style={styles.productDetailsContent}>
                <View style={styles.productDetailsCategoryBadge}>
                  <Tag size={14} color="#fff" />
                  <Text style={styles.productDetailsCategoryText}>{selectedProduct.category}</Text>
                </View>

                <Text style={styles.productDetailsName}>{selectedProduct.name}</Text>
                <Text style={styles.productDetailsPrice}>${selectedProduct.price.toFixed(2)}</Text>

                <View style={styles.productDetailsSection}>
                  <Text style={styles.productDetailsSectionTitle}>Descripción</Text>
                  <Text style={styles.productDetailsDescription}>{selectedProduct.description}</Text>
                </View>

                <View style={styles.productDetailsSection}>
                  <Text style={styles.productDetailsSectionTitle}>Características</Text>
                  <View style={styles.productDetailsFeatures}>
                    <View style={styles.productDetailsFeatureItem}>
                      <Check size={16} color="#2389DA" />
                      <Text style={styles.productDetailsFeatureText}>Alta calidad</Text>
                    </View>
                    <View style={styles.productDetailsFeatureItem}>
                      <Check size={16} color="#2389DA" />
                      <Text style={styles.productDetailsFeatureText}>Garantía de 1 año</Text>
                    </View>
                    <View style={styles.productDetailsFeatureItem}>
                      <Check size={16} color="#2389DA" />
                      <Text style={styles.productDetailsFeatureText}>Soporte técnico</Text>
                    </View>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.productDetailsAddButton}
                  onPress={() => {
                    setShowProductDetails(false)
                    handleAddToCart(selectedProduct)
                  }}
                >
                  <Text style={styles.productDetailsAddButtonText}>Agregar al carrito</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}
        </View>
      </Modal>

      {/* Cart Modal */}
      <Modal visible={isCartVisible} animationType="slide" onRequestClose={() => setIsCartVisible(false)}>
        <View style={styles.cartContainer}>
          <LinearGradient
            colors={["#0A2342", "#126E82"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.cartHeader}
          >
            <Text style={styles.cartTitle}>Carrito de Compras</Text>
            <TouchableOpacity onPress={() => setIsCartVisible(false)} style={styles.closeCartButton}>
              <X size={20} color="#fff" />
            </TouchableOpacity>
          </LinearGradient>

          {items.length === 0 ? (
            <View style={styles.emptyCart}>
              <Image
                source={{ uri: "https://cdn-icons-png.flaticon.com/512/2038/2038854.png" }}
                style={styles.emptyCartImage}
              />
              <Text style={styles.emptyCartText}>Tu carrito está vacío</Text>
              <Text style={styles.emptyCartSubtext}>Agrega productos para comenzar</Text>
              <TouchableOpacity style={styles.continueShopping} onPress={() => setIsCartVisible(false)}>
                <Text style={styles.continueShoppingText}>Continuar comprando</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <FlatList
                data={items}
                renderItem={renderCartItem}
                keyExtractor={(item) => item._id}
                contentContainerStyle={styles.cartList}
              />
              <View style={styles.cartFooter}>
                <View style={styles.orderDescriptionContainer}>
                  <Text style={styles.orderDescriptionLabel}>Notas adicionales:</Text>
                  <TextInput
                    style={styles.orderDescription}
                    placeholder="Agregar descripción a la orden..."
                    value={orderDescription}
                    onChangeText={setOrderDescription}
                    multiline
                    placeholderTextColor="#999"
                  />
                </View>

                <View style={styles.cartSummary}>
                  <View style={styles.cartSummaryRow}>
                    <Text style={styles.cartSummaryLabel}>Subtotal:</Text>
                    <Text style={styles.cartSummaryValue}>${getTotal().toFixed(2)}</Text>
                  </View>
                  <View style={styles.cartSummaryRow}>
                    <Text style={styles.cartSummaryLabel}>Envío:</Text>
                    <Text style={styles.cartSummaryValue}>Gratis</Text>
                  </View>
                  <View style={[styles.cartSummaryRow, styles.cartSummaryTotal]}>
                    <Text style={styles.cartSummaryTotalLabel}>Total:</Text>
                    <Text style={styles.cartSummaryTotalValue}>${getTotal().toFixed(2)}</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.checkoutButton, isSubmitting && styles.checkoutButtonDisabled]}
                  onPress={handleSubmitOrder}
                  disabled={isSubmitting}
                  activeOpacity={0.8}
                >
                  {isSubmitting ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.checkoutButtonText}>Realizar Pedido</Text>
                  )}
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </Modal>

      {/* Payment Modal */}
      <Modal
        visible={showPaymentModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPaymentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.paymentModalContent}>
            <LinearGradient colors={["#0A2342", "#126E82"]} style={styles.paymentModalHeader}>
              <Check size={40} color="#fff" />
            </LinearGradient>

            <View style={styles.paymentTextContainer}>
              <Text style={styles.paymentTitle}>¡Pedido Recibido!</Text>
              <Text style={styles.orderNumber}>Orden #{currentOrderId.slice(-8)}</Text>
              <Text style={styles.paymentSubtitle}>
                Para completar tu pedido, contacta con nosotros por WhatsApp para coordinar el pago y la entrega
              </Text>
            </View>

            <TouchableOpacity style={styles.whatsappButton} onPress={handleWhatsAppPress}>
              <Text style={styles.whatsappButtonText}>Contactar por WhatsApp</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.closePaymentButton} onPress={() => setShowPaymentModal(false)}>
              <Text style={styles.closePaymentButtonText}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerIcons: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
  },
  categoriesWrapper: {
    backgroundColor: "#fff",
    paddingVertical: 12,
    marginTop: 16,
    marginBottom: 8,
    borderRadius: 16,
    marginHorizontal: 16,
    shadowColor: "#0A2342",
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
    paddingHorizontal: 12,
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F5F7FA",
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#E1E8ED",
  },
  categoryButtonActive: {
    backgroundColor: "#0A2342",
    borderColor: "#0A2342",
  },
  categoryButtonText: {
    fontSize: 14,
    color: "#0A2342",
    textTransform: "capitalize",
  },
  categoryButtonTextActive: {
    color: "#fff",
    fontWeight: "600",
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
    color: "#0A2342",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#F5F7FA",
  },
  errorText: {
    fontSize: 16,
    color: "#0A2342",
    textAlign: "center",
    marginVertical: 16,
  },
  retryButton: {
    backgroundColor: "#2389DA",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  productList: {
    padding: 12,
  },
  productRow: {
    justifyContent: "space-between",
    marginBottom: 12,
  },
  productCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    width: "48%",
    shadowColor: "#0A2342",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  imageContainer: {
    position: "relative",
  },
  productImage: {
    width: "100%",
    height: 140,
    resizeMode: "cover",
  },
  imageGradient: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 40,
  },
  categoryBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "rgba(10, 35, 66, 0.8)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  categoryText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
    color: "#0A2342",
  },
  productDescription: {
    fontSize: 12,
    color: "#666",
    lineHeight: 16,
    marginBottom: 12,
    height: 32,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "auto",
  },
  priceContainer: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 10,
    color: "#666",
    marginBottom: 2,
  },
  productPrice: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2389DA",
  },
  addButton: {
    backgroundColor: "#0A2342",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  cartButtonContainer: {
    position: "absolute",
    right: 16,
    bottom: 16,
  },
  cartButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#0A2342",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  cartButtonGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  badge: {
    position: "absolute",
    right: -5,
    top: -5,
    backgroundColor: "#FF6B6B",
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  badgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(10, 35, 66, 0.7)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
    width: "90%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 24,
    color: "#0A2342",
  },
  quantityModalContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },
  quantityModalButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  quantityButtonMinus: {
    backgroundColor: "#E1E8ED",
  },
  quantityButtonPlus: {
    backgroundColor: "#2389DA",
  },
  quantityButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  quantityModalValue: {
    fontSize: 20,
    fontWeight: "bold",
    marginHorizontal: 24,
    color: "#0A2342",
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  modalButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#E1E8ED",
  },
  confirmButton: {
    backgroundColor: "#2389DA",
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0A2342",
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
  cartContainer: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  cartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingTop: 50,
  },
  cartTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  closeCartButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  emptyCart: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyCartImage: {
    width: 120,
    height: 120,
    marginBottom: 20,
    opacity: 0.7,
  },
  emptyCartText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0A2342",
    marginBottom: 8,
  },
  emptyCartSubtext: {
    fontSize: 16,
    color: "#666",
    marginBottom: 24,
  },
  continueShopping: {
    backgroundColor: "#2389DA",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  continueShoppingText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  cartList: {
    padding: 16,
  },
  cartItem: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    shadowColor: "#0A2342",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cartItemImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginRight: 12,
  },
  cartItemInfo: {
    flex: 1,
  },
  cartItemName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
    color: "#0A2342",
  },
  cartItemPrice: {
    fontSize: 16,
    color: "#2389DA",
    fontWeight: "600",
    marginBottom: 8,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  quantityButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  quantity: {
    fontSize: 16,
    fontWeight: "bold",
    marginHorizontal: 12,
    color: "#0A2342",
  },
  removeButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#FF6B6B",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
  },
  cartFooter: {
    padding: 16,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#E1E8ED",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: "#0A2342",
    shadowOffset: {
      width: 0,
      height: -3,
    },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 10,
  },
  orderDescriptionContainer: {
    marginBottom: 16,
  },
  orderDescriptionLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0A2342",
    marginBottom: 8,
  },
  orderDescription: {
    borderWidth: 1,
    borderColor: "#E1E8ED",
    borderRadius: 12,
    padding: 12,
    minHeight: 80,
    textAlignVertical: "top",
    fontSize: 14,
    backgroundColor: "#F9FAFC",
    color: "#0A2342",
  },
  cartSummary: {
    marginBottom: 20,
    backgroundColor: "#F9FAFC",
    borderRadius: 12,
    padding: 16,
  },
  cartSummaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  cartSummaryLabel: {
    fontSize: 14,
    color: "#666",
  },
  cartSummaryValue: {
    fontSize: 14,
    color: "#0A2342",
    fontWeight: "500",
  },
  cartSummaryTotal: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#E1E8ED",
  },
  cartSummaryTotalLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0A2342",
  },
  cartSummaryTotalValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#2389DA",
  },
  checkoutButton: {
    backgroundColor: "#2389DA",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    shadowColor: "#2389DA",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  checkoutButtonDisabled: {
    opacity: 0.7,
  },
  checkoutButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  paymentModalContent: {
    backgroundColor: "#fff",
    borderRadius: 20,
    width: "90%",
    maxWidth: 400,
    alignItems: "center",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
  },
  paymentModalHeader: {
    width: "100%",
    height: 120,
    justifyContent: "center",
    alignItems: "center",
  },
  paymentTextContainer: {
    padding: 24,
    alignItems: "center",
  },
  paymentTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#0A2342",
    marginBottom: 8,
    textAlign: "center",
  },
  paymentSubtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 24,
    marginTop: 16,
  },
  orderNumber: {
    fontSize: 18,
    fontWeight: "600",
    color: "#2389DA",
    marginBottom: 8,
    backgroundColor: "#F0F7FF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  whatsappButton: {
    backgroundColor: "#25D366",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginBottom: 12,
    width: "90%",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#25D366",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  whatsappButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  closePaymentButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  closePaymentButtonText: {
    color: "#666",
    fontSize: 16,
  },
  productDetailsContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  closeDetailsButton: {
    position: "absolute",
    top: 50,
    right: 16,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  productDetailsScroll: {
    flex: 1,
  },
  productDetailsImage: {
    width: "100%",
    height: 300,
    resizeMode: "cover",
  },
  productDetailsContent: {
    padding: 20,
    paddingTop: 30,
  },
  productDetailsCategoryBadge: {
    backgroundColor: "#0A2342",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    marginBottom: 16,
  },
  productDetailsCategoryText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  productDetailsName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#0A2342",
    marginBottom: 8,
  },
  productDetailsPrice: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#2389DA",
    marginBottom: 24,
  },
  productDetailsSection: {
    marginBottom: 24,
  },
  productDetailsSectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0A2342",
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E1E8ED",
    paddingBottom: 8,
  },
  productDetailsDescription: {
    fontSize: 16,
    color: "#666",
    lineHeight: 24,
  },
  productDetailsFeatures: {
    gap: 12,
  },
  productDetailsFeatureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  productDetailsFeatureText: {
    fontSize: 16,
    color: "#0A2342",
  },
  productDetailsAddButton: {
    backgroundColor: "#2389DA",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginTop: 16,
    shadowColor: "#2389DA",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  productDetailsAddButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
})
