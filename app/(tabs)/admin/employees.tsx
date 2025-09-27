import { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, StatusBar } from 'react-native';
import { UserPlus, Mail, User, Lock, Shield, Zap, Eye, EyeOff } from 'lucide-react-native';
import { z } from 'zod';
import { useAuth } from '@/hooks/useAuth';
import { buildApiEndpoint } from '@/config/api';
import { LinearGradient } from 'expo-linear-gradient';

const employeeSchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  email: z.string().email('Correo electrónico inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
});

type EmployeeForm = z.infer<typeof employeeSchema>;

export default function EmployeesScreen() {
  const { user, token } = useAuth();
  const [form, setForm] = useState<EmployeeForm>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<Partial<EmployeeForm>>({});
  const [apiError, setApiError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleCreateEmployee = async () => {
    try {
      employeeSchema.parse(form);
      setApiError('');
      setSuccessMessage('');
      setIsSubmitting(true);

      const response = await fetch(buildApiEndpoint('/auth/create-employee'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setApiError(data.message || 'Error al crear el empleado');
        return;
      }

      if (data.success) {
        setSuccessMessage('¡Empleado creado exitosamente! 🎉');
        setForm({
          name: '',
          email: '',
          password: '',
          confirmPassword: '',
        });
        setErrors({});
      } else {
        setApiError(data.message || 'Error al crear el empleado');
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        const formattedErrors: Partial<EmployeeForm> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            formattedErrors[err.path[0] as keyof EmployeeForm] = err.message;
          }
        });
        setErrors(formattedErrors);
      } else {
        setApiError('Error al conectar con el servidor');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user || user.role !== 'admin') {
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
            <Text style={styles.headerTitle}>Crear Empleado</Text>
            <Text style={styles.headerSubtitle}>Agrega nuevos empleados al sistema</Text>
          </View>
          <View style={styles.headerIcons}>
            <Shield size={20} color="#FFFFFF" style={{marginRight: 8}} />
            <Zap size={20} color="#FFFFFF" />
          </View>
        </LinearGradient>
        
        <View style={styles.centerContainer}>
          <Shield size={60} color="#E53935" />
          <Text style={styles.accessDeniedTitle}>Acceso Denegado</Text>
          <Text style={styles.accessDeniedMessage}>No tienes permisos para ver esta sección</Text>
        </View>
      </View>
    );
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
          <Text style={styles.headerTitle}>Crear Empleado</Text>
          <Text style={styles.headerSubtitle}>Agrega nuevos empleados al sistema</Text>
        </View>
        <View style={styles.headerIcons}>
          <Shield size={20} color="#FFFFFF" style={{marginRight: 8}} />
          <Zap size={20} color="#FFFFFF" />
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.formCard}>
            {successMessage ? (
              <LinearGradient
                colors={['#4CAF50', '#388E3C']}
                style={styles.successContainer}
              >
                <Text style={styles.successText}>{successMessage}</Text>
              </LinearGradient>
            ) : null}

            {apiError ? (
              <LinearGradient
                colors={['#F44336', '#D32F2F']}
                style={styles.errorContainer}
              >
                <Text style={styles.apiErrorText}>{apiError}</Text>
              </LinearGradient>
            ) : null}

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Nombre completo</Text>
              <View style={[styles.inputWrapper, errors.name && styles.inputError]}>
                <View style={styles.inputIconContainer}>
                  <User size={20} color="#2389DA" />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Nombre del empleado"
                  placeholderTextColor="#999"
                  autoCapitalize="words"
                  value={form.name}
                  onChangeText={(text) => {
                    setForm((prev) => ({ ...prev, name: text }));
                    setErrors((prev) => ({ ...prev, name: undefined }));
                    setApiError('');
                    setSuccessMessage('');
                  }}
                />
              </View>
              {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Correo electrónico</Text>
              <View style={[styles.inputWrapper, errors.email && styles.inputError]}>
                <View style={styles.inputIconContainer}>
                  <Mail size={20} color="#2389DA" />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="correo@empresa.com"
                  placeholderTextColor="#999"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={form.email}
                  onChangeText={(text) => {
                    setForm((prev) => ({ ...prev, email: text }));
                    setErrors((prev) => ({ ...prev, email: undefined }));
                    setApiError('');
                    setSuccessMessage('');
                  }}
                />
              </View>
              {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Contraseña</Text>
              <View style={[styles.inputWrapper, errors.password && styles.inputError]}>
                <View style={styles.inputIconContainer}>
                  <Lock size={20} color="#2389DA" />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Mínimo 6 caracteres"
                  placeholderTextColor="#999"
                  secureTextEntry={!showPassword}
                  value={form.password}
                  onChangeText={(text) => {
                    setForm((prev) => ({ ...prev, password: text }));
                    setErrors((prev) => ({ ...prev, password: undefined }));
                    setApiError('');
                    setSuccessMessage('');
                  }}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff size={20} color="#666" />
                  ) : (
                    <Eye size={20} color="#666" />
                  )}
                </TouchableOpacity>
              </View>
              {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Confirmar contraseña</Text>
              <View style={[styles.inputWrapper, errors.confirmPassword && styles.inputError]}>
                <View style={styles.inputIconContainer}>
                  <Lock size={20} color="#2389DA" />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Repite la contraseña"
                  placeholderTextColor="#999"
                  secureTextEntry={!showConfirmPassword}
                  value={form.confirmPassword}
                  onChangeText={(text) => {
                    setForm((prev) => ({ ...prev, confirmPassword: text }));
                    setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                    setApiError('');
                    setSuccessMessage('');
                  }}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={20} color="#666" />
                  ) : (
                    <Eye size={20} color="#666" />
                  )}
                </TouchableOpacity>
              </View>
              {errors.confirmPassword && (
                <Text style={styles.errorText}>{errors.confirmPassword}</Text>
              )}
            </View>

            <TouchableOpacity 
              style={[styles.createButton, isSubmitting && styles.createButtonDisabled]}
              onPress={handleCreateEmployee}
              disabled={isSubmitting}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#2389DA', '#0A2342']}
                style={styles.createButtonGradient}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <UserPlus size={20} color="#fff" />
                    <Text style={styles.createButtonText}>Crear Empleado</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <View style={styles.infoCard}>
            <LinearGradient
              colors={['#E3F2FD', '#BBDEFB']}
              style={styles.infoCardGradient}
            >
              <View style={styles.infoHeader}>
                <Shield size={24} color="#2389DA" />
                <Text style={styles.infoTitle}>Información importante</Text>
              </View>
              <View style={styles.infoContent}>
                <View style={styles.infoItem}>
                  <Text style={styles.infoBullet}>•</Text>
                  <Text style={styles.infoText}>Los empleados podrán gestionar órdenes y productos</Text>
                </View>
                <View style={styles.infoItem}>
                  <Text style={styles.infoBullet}>•</Text>
                  <Text style={styles.infoText}>Tendrán acceso al panel de administración</Text>
                </View>
                <View style={styles.infoItem}>
                  <Text style={styles.infoBullet}>•</Text>
                  <Text style={styles.infoText}>No podrán crear otros usuarios</Text>
                </View>
                <View style={styles.infoItem}>
                  <Text style={styles.infoBullet}>•</Text>
                  <Text style={styles.infoText}>Comparte las credenciales de forma segura</Text>
                </View>
              </View>
            </LinearGradient>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    padding: 20,
    paddingTop: 50,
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
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    gap: 20,
    paddingBottom: 40,
  },
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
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
  successContainer: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  successText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '600',
  },
  errorContainer: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  apiErrorText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '600',
  },
  inputContainer: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0A2342',
    marginBottom: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E1E8ED',
    borderRadius: 12,
    backgroundColor: '#F9FAFC',
    overflow: 'hidden',
  },
  inputError: {
    borderColor: '#E53935',
    backgroundColor: '#FFEBEE',
  },
  inputIconContainer: {
    width: 50,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(35, 137, 218, 0.1)',
  },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    height: 56,
    fontSize: 16,
    color: '#0A2342',
  },
  eyeButton: {
    width: 50,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: '#dc2626',
    fontSize: 14,
    marginTop: 4,
  },
  createButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 8,
    shadowColor: '#2389DA',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  createButtonGradient: {
    height: 56,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  createButtonDisabled: {
    opacity: 0.7,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  infoCard: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#0A2342',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  infoCardGradient: {
    padding: 20,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0A2342',
    marginLeft: 12,
  },
  infoContent: {
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  infoBullet: {
    fontSize: 16,
    color: '#2389DA',
    fontWeight: 'bold',
    marginTop: 2,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  accessDeniedTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0A2342',
    marginTop: 16,
    marginBottom: 8,
  },
  accessDeniedMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});