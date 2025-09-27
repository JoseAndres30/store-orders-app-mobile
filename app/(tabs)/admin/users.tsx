"use client"

import { useState, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  RefreshControl,
  StatusBar,
  Image,
} from "react-native"
import {
  Trash2,
  CircleUser as UserCircle,
  Shield,
  Mail,
  Calendar,
  AlertTriangle,
  Users,
  UserPlus,
} from "lucide-react-native"
import { useAuth } from "@/hooks/useAuth"
import { buildApiEndpoint } from "@/config/api"
import { LinearGradient } from "expo-linear-gradient"

interface User {
  _id: string
  name: string
  email: string
  role: {
    name: string
  }
  createdAt: string
}

export default function UsersScreen() {
  const { user: currentUser, token } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedUser, setSelectedUser] = useState<string | null>(null)

  const fetchUsers = async (showLoading = true) => {
    try {
      if (showLoading) {
        setLoading(true)
      }
      setError(null)

      const response = await fetch(buildApiEndpoint("/users"), {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      })

      if (!response.ok) {
        throw new Error("Error al cargar los usuarios")
      }

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.message || "Error al cargar los usuarios")
      }

      setUsers(data.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar los usuarios")
    } finally {
      if (showLoading) {
        setLoading(false)
      }
      setRefreshing(false)
    }
  }

  useEffect(() => {
    if (currentUser?.role === "admin") {
      fetchUsers()
    } else {
      setLoading(false)
    }
  }, [currentUser])

  const handleDeleteUser = async (userId: string) => {
    Alert.alert("Confirmar eliminación", "¿Estás seguro de que quieres eliminar este usuario?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          try {
            const response = await fetch(buildApiEndpoint(`/users/${userId}`), {
              method: "DELETE",
              headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json",
              },
            })

            const data = await response.json()

            if (!response.ok) {
              throw new Error(data.message || "Error al eliminar el usuario")
            }

            setUsers((prev) => prev.filter((user) => user._id !== userId))

            Alert.alert("Usuario eliminado", "El usuario ha sido eliminado correctamente", [{ text: "OK" }])
          } catch (err) {
            Alert.alert("Error", err instanceof Error ? err.message : "Error al eliminar el usuario")
          }
        },
      },
    ])
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin":
        return ["#D81B60", "#C2185B"]
      case "employee":
        return ["#43A047", "#388E3C"]
      default:
        return ["#1E88E5", "#1976D2"]
    }
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin":
        return <Shield size={16} color="#fff" />
      case "employee":
        return <UserPlus size={16} color="#fff" />
      default:
        return <UserCircle size={16} color="#fff" />
    }
  }

  const toggleUserDetails = (userId: string) => {
    setSelectedUser(selectedUser === userId ? null : userId)
  }

  const renderUserItem = ({ item }: { item: User }) => {
    const isSelected = selectedUser === item._id
    const roleColors = getRoleColor(item.role.name)

    return (
      <TouchableOpacity
        style={[styles.userCard, isSelected && styles.userCardSelected]}
        onPress={() => toggleUserDetails(item._id)}
        activeOpacity={0.9}
      >
        <View style={styles.userHeader}>
          <View style={styles.userAvatarContainer}>
            <LinearGradient colors={roleColors} style={styles.userAvatar}>
              <Text style={styles.userInitial}>{item.name.charAt(0).toUpperCase()}</Text>
            </LinearGradient>
          </View>

          <View style={styles.userInfo}>
            <Text style={styles.userName}>{item.name}</Text>
            <Text style={styles.userEmail}>{item.email}</Text>
          </View>

          <LinearGradient colors={roleColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.roleBadge}>
            {getRoleIcon(item.role.name)}
            <Text style={styles.roleText}>{item.role.name}</Text>
          </LinearGradient>
        </View>

        {isSelected && (
          <View style={styles.userDetails}>
            <View style={styles.userDetailItem}>
              <Calendar size={18} color="#666" />
              <Text style={styles.userDetailText}>Registrado el {formatDate(item.createdAt)}</Text>
            </View>

            <View style={styles.userDetailItem}>
              <Mail size={18} color="#666" />
              <Text style={styles.userDetailText}>{item.email}</Text>
            </View>

            <View style={styles.userActions}>
              {item._id !== currentUser?._id ? (
                <TouchableOpacity style={styles.deleteButton} onPress={() => handleDeleteUser(item._id)}>
                  <LinearGradient colors={["#F44336", "#D32F2F"]} style={styles.deleteButtonGradient}>
                    <Trash2 size={18} color="#fff" />
                    <Text style={styles.deleteButtonText}>Eliminar usuario</Text>
                  </LinearGradient>
                </TouchableOpacity>
              ) : (
                <View style={styles.currentUserNote}>
                  <AlertTriangle size={18} color="#FF9800" />
                  <Text style={styles.currentUserNoteText}>Este es tu usuario actual</Text>
                </View>
              )}
            </View>
          </View>
        )}
      </TouchableOpacity>
    )
  }

  if (!currentUser || currentUser.role !== "admin") {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0A2342" />
        <LinearGradient
          colors={["#0A2342", "#126E82"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.header}
        >
          <View>
            <Text style={styles.headerTitle}>Gestión de Usuarios</Text>
            <Text style={styles.headerSubtitle}>Administra los usuarios del sistema</Text>
          </View>
          <View style={styles.headerIcons}>
            <Shield size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Users size={20} color="#FFFFFF" />
          </View>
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
          <View>
            <Text style={styles.headerTitle}>Gestión de Usuarios</Text>
            <Text style={styles.headerSubtitle}>Administra los usuarios del sistema</Text>
          </View>
          <View style={styles.headerIcons}>
            <Shield size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Users size={20} color="#FFFFFF" />
          </View>
        </LinearGradient>

        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2389DA" />
          <Text style={styles.loadingText}>Cargando usuarios...</Text>
        </View>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A2342" />
      <LinearGradient colors={["#0A2342", "#126E82"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Gestión de Usuarios</Text>
          <Text style={styles.headerSubtitle}>Administra los usuarios del sistema</Text>
        </View>
        <View style={styles.headerIcons}>
          <Shield size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
          <Users size={20} color="#FFFFFF" />
        </View>
      </LinearGradient>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <LinearGradient colors={["#E3F2FD", "#BBDEFB"]} style={styles.statCardGradient}>
            <View style={styles.statIconContainer}>
              <Users size={24} color="#2389DA" />
            </View>
            <Text style={styles.statValue}>{users.length}</Text>
            <Text style={styles.statLabel}>Usuarios</Text>
          </LinearGradient>
        </View>

        <View style={styles.statCard}>
          <LinearGradient colors={["#FCE4EC", "#F8BBD9"]} style={styles.statCardGradient}>
            <View style={styles.statIconContainer}>
              <Shield size={24} color="#D81B60" />
            </View>
            <Text style={styles.statValue}>{users.filter((user) => user.role.name === "admin").length}</Text>
            <Text style={styles.statLabel}>Admins</Text>
          </LinearGradient>
        </View>

        <View style={styles.statCard}>
          <LinearGradient colors={["#E8F5E9", "#C8E6C9"]} style={styles.statCardGradient}>
            <View style={styles.statIconContainer}>
              <UserPlus size={24} color="#43A047" />
            </View>
            <Text style={styles.statValue}>{users.filter((user) => user.role.name === "employee").length}</Text>
            <Text style={styles.statLabel}>Empleados</Text>
          </LinearGradient>
        </View>
      </View>

      <FlatList
        data={users}
        renderItem={renderUserItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true)
              fetchUsers(false)
            }}
            colors={["#2389DA"]}
            tintColor="#2389DA"
          />
        }
        ListEmptyComponent={
          error ? (
            <View style={styles.errorContainer}>
              <AlertTriangle size={60} color="#F44336" />
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity style={styles.retryButton} onPress={() => fetchUsers()}>
                <LinearGradient colors={["#2389DA", "#0A2342"]} style={styles.retryButtonGradient}>
                  <Text style={styles.retryButtonText}>Reintentar</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Image
                source={{ uri: "https://cdn-icons-png.flaticon.com/512/3126/3126649.png" }}
                style={styles.emptyImage}
              />
              <Text style={styles.emptyTitle}>Sin usuarios</Text>
              <Text style={styles.emptyText}>No hay usuarios registrados en el sistema</Text>
            </View>
          )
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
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
    flexDirection: "row",
    alignItems: "center",
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
    marginBottom: 8,
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#0A2342",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statCardGradient: {
    padding: 16,
    alignItems: "center",
  },
  statIconContainer: {
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#0A2342",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
  },
  listContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  userCard: {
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
  userCardSelected: {
    borderWidth: 2,
    borderColor: "#2389DA",
  },
  userHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  userAvatarContainer: {
    marginRight: 12,
  },
  userAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  userInitial: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0A2342",
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: "#666",
  },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  roleText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
    marginLeft: 4,
  },
  userDetails: {
    padding: 16,
    backgroundColor: "#F9FAFC",
    borderTopWidth: 1,
    borderTopColor: "#E1E8ED",
  },
  userDetailItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  userDetailText: {
    fontSize: 14,
    color: "#0A2342",
    marginLeft: 8,
  },
  userActions: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  deleteButton: {
    borderRadius: 8,
    overflow: "hidden",
  },
  deleteButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  deleteButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 8,
  },
  currentUserNote: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF8E1",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#FFE082",
  },
  currentUserNoteText: {
    color: "#FF9800",
    fontSize: 14,
    marginLeft: 8,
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
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  retryButtonGradient: {
    paddingHorizontal: 24,
    paddingVertical: 12,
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
