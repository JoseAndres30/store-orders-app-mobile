"use client"

import { useState, useEffect, useCallback } from "react"
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Platform,
  RefreshControl,
  StatusBar,
  Image,
  Dimensions,
  ScrollView,
} from "react-native"
import {
  Calendar,
  Filter,
  ChevronDown,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  AlertTriangle,
  DollarSign,
  X,
} from "lucide-react-native"
import DateTimePicker from "@react-native-community/datetimepicker"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { useAuth } from "@/hooks/useAuth"
import { buildApiEndpoint } from "@/config/api"
import { LinearGradient } from "expo-linear-gradient"

const { width, height } = Dimensions.get("window")

interface OrderItem {
  product: {
    _id: string
    name: string
    price: number
  }
  quantity: number
  price: number
}

interface Order {
  _id: string
  user: {
    name: string
    email: string
  } | null
  items: OrderItem[]
  total: number
  status: "pending" | "processing" | "completed" | "cancelled"
  description?: string
  createdAt: string
}

type DatePickerType = "start" | "end"

const REFRESH_INTERVAL = 30000 // 30 seconds

export default function AdminOrdersScreen() {
  const { user, token } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [totalSales, setTotalSales] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [startDate, setStartDate] = useState<Date | null>(null)
  const [endDate, setEndDate] = useState<Date | null>(null)
  const [selectedStatus, setSelectedStatus] = useState<Order["status"] | "">("")
  const [isFilterVisible, setIsFilterVisible] = useState(false)
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [activeDatePicker, setActiveDatePicker] = useState<DatePickerType>("start")
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null)
  const [statusMenuVisible, setStatusMenuVisible] = useState<string | null>(null)

  const fetchOrders = async (showLoading = true) => {
    try {
      if (showLoading) {
        setError(null)
      }
      let url = buildApiEndpoint("/orders")
      const params = new URLSearchParams()

      if (startDate) {
        params.append("startDate", startDate.toISOString())
      }
      if (endDate) {
        params.append("endDate", endDate.toISOString())
      }
      if (selectedStatus) {
        params.append("status", selectedStatus)
      }

      if (params.toString()) {
        url += `?${params.toString()}`
      }

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Error al cargar las órdenes")
      }

      setOrders(data.data)
      setTotalSales(data.totalSales || 0)
    } catch (err) {
      if (showLoading) {
        setError(err instanceof Error ? err.message : "Error al cargar las órdenes")
      }
    } finally {
      if (showLoading) {
        setLoading(false)
      }
      setRefreshing(false)
    }
  }

  useEffect(() => {
    if (user?.role === "admin" || user?.role === "employee") {
      fetchOrders()
    } else {
      setLoading(false)
    }
  }, [user, startDate, endDate, selectedStatus])

  useEffect(() => {
    if (!user || (user.role !== "admin" && user.role !== "employee")) return

    const intervalId = setInterval(() => {
      fetchOrders(false)
    }, REFRESH_INTERVAL)

    return () => clearInterval(intervalId)
  }, [user, startDate, endDate, selectedStatus])

  const onRefresh = useCallback(() => {
    setRefreshing(true)
    fetchOrders(false)
  }, [startDate, endDate, selectedStatus])

  const handleDatePress = (type: DatePickerType) => {
    setActiveDatePicker(type)
    setShowDatePicker(true)
  }

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === "ios")
    if (selectedDate) {
      if (activeDatePicker === "start") {
        setStartDate(selectedDate)
      } else {
        setEndDate(selectedDate)
      }
    }
  }

  const formatDisplayDate = (date: Date | null) => {
    if (!date) return ""
    return format(date, "dd MMM yyyy", { locale: es })
  }

  const handleStatusUpdate = async (orderId: string, newStatus: Order["status"]) => {
    try {
      const response = await fetch(buildApiEndpoint(`/orders/${orderId}/status`), {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Error al actualizar el estado")
      }

      setOrders(orders.map((order) => (order._id === orderId ? { ...order, status: newStatus } : order)))

      // Close status menu
      setStatusMenuVisible(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al actualizar el estado")
    }
  }

  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return "#FF9800"
      case "processing":
        return "#2389DA"
      case "completed":
        return "#4CAF50"
      case "cancelled":
        return "#F44336"
      default:
        return "#95a5a6"
    }
  }

  const getStatusGradient = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return ["#FF9800", "#F57C00"]
      case "processing":
        return ["#2389DA", "#1976D2"]
      case "completed":
        return ["#4CAF50", "#388E3C"]
      case "cancelled":
        return ["#F44336", "#D32F2F"]
      default:
        return ["#95a5a6", "#7f8c8d"]
    }
  }

  const getStatusIcon = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return <Clock size={16} color="#fff" />
      case "processing":
        return <RefreshCw size={16} color="#fff" />
      case "completed":
        return <CheckCircle size={16} color="#fff" />
      case "cancelled":
        return <XCircle size={16} color="#fff" />
      default:
        return <Package size={16} color="#fff" />
    }
  }

  const getStatusText = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return "Pendiente"
      case "processing":
        return "En proceso"
      case "completed":
        return "Completado"
      case "cancelled":
        return "Cancelado"
      default:
        return status
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return format(date, "dd 'de' MMMM 'de' yyyy 'a las' HH:mm", { locale: es })
  }

  const toggleOrderExpand = (orderId: string) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId)
    // Close status menu if open
    setStatusMenuVisible(null)
  }

  const toggleStatusMenu = (orderId: string) => {
    setStatusMenuVisible(statusMenuVisible === orderId ? null : orderId)
  }

  const clearFilters = () => {
    setStartDate(null)
    setEndDate(null)
    setSelectedStatus("")
  }

  const hasActiveFilters = startDate || endDate || selectedStatus

  const renderOrderItem = ({ item }: { item: Order }) => {
    const isExpanded = expandedOrder === item._id
    const isStatusMenuOpen = statusMenuVisible === item._id
    const statusGradient = getStatusGradient(item.status)

    return (
      <View style={styles.orderCard}>
        <TouchableOpacity style={styles.orderHeader} onPress={() => toggleOrderExpand(item._id)} activeOpacity={0.9}>
          <View style={styles.orderIdContainer}>
            <Text style={styles.orderIdLabel}>Orden</Text>
            <Text style={styles.orderId}>#{item._id.slice(-8)}</Text>
          </View>

          <View style={styles.statusContainer}>
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation()
                toggleStatusMenu(item._id)
              }}
              style={styles.statusBadgeContainer}
            >
              <LinearGradient
                colors={statusGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.statusBadge}
              >
                {getStatusIcon(item.status)}
                <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
                <ChevronDown size={16} color="#fff" style={styles.statusIcon} />
              </LinearGradient>
            </TouchableOpacity>

            <ChevronDown
              size={20}
              color="#0A2342"
              style={[styles.expandIcon, isExpanded && styles.expandIconRotated]}
            />
          </View>
        </TouchableOpacity>

        {isStatusMenuOpen && (
          <View style={styles.statusMenu}>
            {(["pending", "processing", "completed", "cancelled"] as const).map((status) => (
              <TouchableOpacity
                key={status}
                style={[styles.statusMenuItem, item.status === status && styles.statusMenuItemActive]}
                onPress={() => handleStatusUpdate(item._id, status)}
              >
                <LinearGradient colors={getStatusGradient(status)} style={styles.statusMenuItemIcon}>
                  {getStatusIcon(status)}
                </LinearGradient>
                <Text style={styles.statusMenuItemText}>{getStatusText(status)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={styles.orderSummary}>
          <View style={styles.customerInfo}>
            {item.user ? (
              <Text style={styles.customerName}>
                Cliente: <Text style={styles.customerNameValue}>{item.user.name}</Text>
              </Text>
            ) : (
              <Text style={styles.customerName}>Cliente no disponible</Text>
            )}
          </View>

          <View style={styles.orderInfoRow}>
            <Text style={styles.orderInfoLabel}>Fecha:</Text>
            <Text style={styles.orderInfoValue}>{formatDate(item.createdAt)}</Text>
          </View>

          <View style={styles.orderInfoRow}>
            <Text style={styles.orderInfoLabel}>Total:</Text>
            <Text style={styles.orderTotal}>${item.total.toFixed(2)}</Text>
          </View>
        </View>

        {isExpanded && (
          <View style={styles.orderDetails}>
            <View style={styles.itemsList}>
              <Text style={styles.itemsListTitle}>Productos</Text>
              {item.items.map((orderItem, index) => (
                <View key={index} style={styles.itemRow}>
                  <View style={styles.itemQuantityBadge}>
                    <Text style={styles.itemQuantityText}>{orderItem.quantity}</Text>
                  </View>
                  <Text style={styles.itemName}>{orderItem.product.name}</Text>
                  <Text style={styles.itemPrice}>${(orderItem.price * orderItem.quantity).toFixed(2)}</Text>
                </View>
              ))}
            </View>

            {item.description && (
              <View style={styles.descriptionContainer}>
                <Text style={styles.descriptionLabel}>Notas del cliente:</Text>
                <Text style={styles.description}>{item.description}</Text>
              </View>
            )}

            {item.user && (
              <View style={styles.contactInfo}>
                <Text style={styles.contactInfoTitle}>Información de contacto</Text>
                <Text style={styles.contactInfoText}>
                  <Text style={styles.contactInfoLabel}>Nombre:</Text> {item.user.name}
                </Text>
                <Text style={styles.contactInfoText}>
                  <Text style={styles.contactInfoLabel}>Email:</Text> {item.user.email}
                </Text>
              </View>
            )}

            <View style={styles.totalContainer}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalAmount}>${item.total.toFixed(2)}</Text>
            </View>
          </View>
        )}
      </View>
    )
  }

  if (!user || (user.role !== "admin" && user.role !== "employee")) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0A2342" />
        <LinearGradient
          colors={["#0A2342", "#126E82"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.header}
        >
          <Text style={styles.headerTitle}>Gestión de Órdenes</Text>
          <Text style={styles.headerSubtitle}>Administra todas las órdenes</Text>
        </LinearGradient>

        <View style={styles.accessDeniedContainer}>
          <Image
            source={{ uri: "https://cdn-icons-png.flaticon.com/512/1178/1178479.png" }}
            style={styles.accessDeniedImage}
          />
          <Text style={styles.accessDeniedTitle}>Acceso Denegado</Text>
          <Text style={styles.accessDeniedMessage}>No tienes permisos para ver esta sección</Text>
        </View>
      </View>
    )
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0A2342" />
        <LinearGradient
          colors={["#0A2342", "#126E82"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.header}
        >
          <Text style={styles.headerTitle}>Gestión de Órdenes</Text>
          <Text style={styles.headerSubtitle}>Administra todas las órdenes</Text>
        </LinearGradient>

        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2389DA" />
          <Text style={styles.loadingText}>Cargando órdenes...</Text>
        </View>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A2342" />
      <LinearGradient colors={["#0A2342", "#126E82"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Gestión de Órdenes</Text>
          <Text style={styles.headerSubtitle}>Administra todas las órdenes</Text>
        </View>
        <TouchableOpacity
          style={[styles.filterButton, hasActiveFilters && styles.filterButtonActive]}
          onPress={() => setIsFilterVisible(!isFilterVisible)}
        >
          <Filter size={24} color="#fff" />
          {hasActiveFilters && <View style={styles.filterIndicator} />}
        </TouchableOpacity>
      </LinearGradient>

      <View style={styles.dashboardContainer}>
        <View style={styles.dashboardCard}>
          <View style={styles.dashboardIconContainer}>
            <LinearGradient colors={["#2389DA", "#1976D2"]} style={styles.dashboardIcon}>
              <DollarSign size={24} color="#fff" />
            </LinearGradient>
          </View>
          <View style={styles.dashboardContent}>
            <Text style={styles.dashboardLabel}>Ventas Totales</Text>
            <Text style={styles.dashboardValue}>${totalSales.toFixed(2)}</Text>
            {(startDate || endDate) && (
              <Text style={styles.dashboardPeriod}>
                {startDate ? formatDisplayDate(startDate) : "Inicio"} - {endDate ? formatDisplayDate(endDate) : "Fin"}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: "#E3F2FD" }]}>
              <Package size={20} color="#2389DA" />
            </View>
            <Text style={styles.statValue}>{orders.length}</Text>
            <Text style={styles.statLabel}>Órdenes</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: "#E8F5E9" }]}>
              <CheckCircle size={20} color="#4CAF50" />
            </View>
            <Text style={styles.statValue}>{orders.filter((order) => order.status === "completed").length}</Text>
            <Text style={styles.statLabel}>Completadas</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: "#FFF3E0" }]}>
              <Clock size={20} color="#FF9800" />
            </View>
            <Text style={styles.statValue}>{orders.filter((order) => order.status === "pending").length}</Text>
            <Text style={styles.statLabel}>Pendientes</Text>
          </View>
        </View>
      </View>

      {isFilterVisible && (
        <>
          <TouchableOpacity style={styles.filterOverlay} activeOpacity={1} onPress={() => setIsFilterVisible(false)} />
          <View style={styles.filterContainer}>
            <View style={styles.filterHeader}>
              <Text style={styles.filterTitle}>Filtrar Órdenes</Text>
              <TouchableOpacity style={styles.closeButton} onPress={() => setIsFilterVisible(false)}>
                <X size={20} color="#666" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.filterScrollContainer} showsVerticalScrollIndicator={false}>
              <View style={styles.filterSection}>
                <Text style={styles.filterSectionTitle}>Rango de fechas</Text>
                <View style={styles.dateInputContainer}>
                  <TouchableOpacity style={styles.dateInput} onPress={() => handleDatePress("start")}>
                    <Calendar size={18} color="#666" />
                    <Text style={[styles.dateText, !startDate && styles.placeholderText]}>
                      {startDate ? formatDisplayDate(startDate) : "Fecha inicio"}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.dateInput} onPress={() => handleDatePress("end")}>
                    <Calendar size={18} color="#666" />
                    <Text style={[styles.dateText, !endDate && styles.placeholderText]}>
                      {endDate ? formatDisplayDate(endDate) : "Fecha fin"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.filterSection}>
                <Text style={styles.filterSectionTitle}>Estado de la orden</Text>
                <View style={styles.statusFilter}>
                  {(["", "pending", "processing", "completed", "cancelled"] as const).map((status) => (
                    <TouchableOpacity
                      key={status}
                      style={[styles.statusFilterButton, selectedStatus === status && styles.statusFilterButtonActive]}
                      onPress={() => setSelectedStatus(status)}
                    >
                      {status === "" ? (
                        <LinearGradient
                          colors={selectedStatus === status ? ["#2389DA", "#1976D2"] : ["#F9FAFC", "#F9FAFC"]}
                          style={styles.statusFilterButtonContent}
                        >
                          <Text
                            style={[
                              styles.statusFilterText,
                              selectedStatus === status && styles.statusFilterTextActive,
                            ]}
                          >
                            Todos
                          </Text>
                        </LinearGradient>
                      ) : (
                        <LinearGradient
                          colors={selectedStatus === status ? getStatusGradient(status) : ["#F9FAFC", "#F9FAFC"]}
                          style={styles.statusFilterButtonContent}
                        >
                          {selectedStatus === status && getStatusIcon(status)}
                          <Text
                            style={[
                              styles.statusFilterText,
                              selectedStatus === status && styles.statusFilterTextActive,
                              selectedStatus === status && { marginLeft: 6 },
                            ]}
                          >
                            {getStatusText(status)}
                          </Text>
                        </LinearGradient>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </ScrollView>

            <View style={styles.filterActions}>
              <TouchableOpacity style={styles.clearFilterButton} onPress={clearFilters}>
                <Text style={styles.clearFilterButtonText}>Limpiar filtros</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.applyFilterButton} onPress={() => setIsFilterVisible(false)}>
                <LinearGradient colors={["#2389DA", "#1976D2"]} style={styles.applyFilterButtonGradient}>
                  <Text style={styles.applyFilterButtonText}>Aplicar</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}

      {showDatePicker && (
        <DateTimePicker
          value={activeDatePicker === "start" ? startDate || new Date() : endDate || new Date()}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={handleDateChange}
        />
      )}

      {error && (
        <View style={styles.errorContainer}>
          <AlertTriangle size={60} color="#F44336" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => fetchOrders()}>
            <Text style={styles.retryButtonText}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={orders}
        renderItem={renderOrderItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#2389DA"]} tintColor="#2389DA" />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Image
              source={{ uri: "https://cdn-icons-png.flaticon.com/512/4076/4076432.png" }}
              style={styles.emptyImage}
            />
            <Text style={styles.emptyTitle}>Sin órdenes</Text>
            <Text style={styles.emptyText}>No hay órdenes que mostrar con los filtros actuales</Text>
          </View>
        }
      />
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
    paddingTop: 50,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerContent: {
    flex: 1,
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
  filterButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  filterButtonActive: {
    backgroundColor: "rgba(255, 255, 255, 0.3)",
  },
  filterIndicator: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#4CAF50",
  },
  filterOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    zIndex: 998,
  },
  filterContainer: {
    position: "absolute",
    top: 120,
    right: 16,
    width: width * 0.85,
    maxHeight: height * 0.7,
    backgroundColor: "#fff",
    borderRadius: 20,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    zIndex: 999,
  },
  filterHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F4F8",
  },
  filterTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0A2342",
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F5F7FA",
    justifyContent: "center",
    alignItems: "center",
  },
  filterScrollContainer: {
    maxHeight: height * 0.4,
  },
  filterSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F8FAFC",
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0A2342",
    marginBottom: 16,
  },
  dateInputContainer: {
    gap: 12,
  },
  dateInput: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E1E8ED",
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 52,
    backgroundColor: "#F9FAFC",
  },
  dateText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    color: "#0A2342",
  },
  placeholderText: {
    color: "#999",
  },
  statusFilter: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  statusFilterButton: {
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E1E8ED",
    minWidth: (width * 0.85 - 80) / 3,
  },
  statusFilterButtonActive: {
    borderColor: "#2389DA",
    borderWidth: 2,
  },
  statusFilterButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 40,
  },
  statusFilterText: {
    fontSize: 13,
    color: "#666",
    fontWeight: "500",
    textAlign: "center",
  },
  statusFilterTextActive: {
    color: "#fff",
    fontWeight: "600",
  },
  filterActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "#F0F4F8",
  },
  clearFilterButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E1E8ED",
    alignItems: "center",
    backgroundColor: "#F9FAFC",
  },
  clearFilterButtonText: {
    fontSize: 15,
    color: "#666",
    fontWeight: "500",
  },
  applyFilterButton: {
    flex: 1,
    borderRadius: 12,
    overflow: "hidden",
  },
  applyFilterButtonGradient: {
    paddingVertical: 14,
    alignItems: "center",
  },
  applyFilterButtonText: {
    fontSize: 15,
    color: "#fff",
    fontWeight: "600",
  },
  dashboardContainer: {
    padding: 16,
  },
  dashboardCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#0A2342",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  dashboardIconContainer: {
    marginRight: 16,
  },
  dashboardIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  dashboardContent: {
    flex: 1,
  },
  dashboardLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  dashboardValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#0A2342",
    marginBottom: 2,
  },
  dashboardPeriod: {
    fontSize: 12,
    color: "#666",
    fontStyle: "italic",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 12,
    alignItems: "center",
    marginHorizontal: 4,
    shadowColor: "#0A2342",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0A2342",
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
  },
  listContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  orderCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 16,
    shadowColor: "#0A2342",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E1E8ED",
  },
  orderIdContainer: {
    flexDirection: "column",
  },
  orderIdLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 2,
  },
  orderId: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0A2342",
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusBadgeContainer: {
    marginRight: 8,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 4,
    marginRight: 4,
  },
  statusIcon: {
    transform: [{ rotate: "0deg" }],
  },
  expandIcon: {
    transform: [{ rotate: "0deg" }],
  },
  expandIconRotated: {
    transform: [{ rotate: "180deg" }],
  },
  statusMenu: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 8,
    marginHorizontal: 16,
    marginBottom: 8,
    shadowColor: "#0A2342",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusMenuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  statusMenuItemActive: {
    backgroundColor: "#F5F7FA",
  },
  statusMenuItemIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  statusMenuItemText: {
    fontSize: 14,
    color: "#0A2342",
  },
  orderSummary: {
    padding: 16,
    backgroundColor: "#F9FAFC",
  },
  customerInfo: {
    marginBottom: 12,
  },
  customerName: {
    fontSize: 14,
    color: "#666",
  },
  customerNameValue: {
    color: "#0A2342",
    fontWeight: "500",
  },
  orderInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  orderInfoLabel: {
    fontSize: 14,
    color: "#666",
  },
  orderInfoValue: {
    fontSize: 14,
    color: "#0A2342",
    fontWeight: "500",
  },
  orderTotal: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2389DA",
  },
  orderDetails: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#E1E8ED",
  },
  itemsList: {
    marginBottom: 16,
  },
  itemsListTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0A2342",
    marginBottom: 12,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  itemQuantityBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#E1E8ED",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  itemQuantityText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0A2342",
  },
  itemName: {
    flex: 1,
    fontSize: 14,
    color: "#0A2342",
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2389DA",
  },
  descriptionContainer: {
    backgroundColor: "#F9FAFC",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  descriptionLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0A2342",
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  contactInfo: {
    marginBottom: 16,
  },
  contactInfoTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0A2342",
    marginBottom: 8,
  },
  contactInfoText: {
    fontSize: 14,
    color: "#0A2342",
    marginBottom: 4,
  },
  contactInfoLabel: {
    fontWeight: "600",
    color: "#666",
  },
  totalContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E1E8ED",
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "500",
    color: "#0A2342",
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#2389DA",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#0A2342",
  },
  errorContainer: {
    alignItems: "center",
    padding: 24,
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
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyImage: {
    width: 120,
    height: 120,
    marginBottom: 20,
    opacity: 0.7,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0A2342",
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
  accessDeniedContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  accessDeniedImage: {
    width: 120,
    height: 120,
    marginBottom: 20,
    opacity: 0.7,
  },
  accessDeniedTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#0A2342",
    marginBottom: 8,
  },
  accessDeniedMessage: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
})
