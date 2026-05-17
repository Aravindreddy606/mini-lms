import { useState } from 'react';
import {
  Text,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { Link, router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '../../src/stores/authStore';
import { FormInput } from '../../src/components/FormInput';
import { OfflineBanner } from '../../src/components/OfflineBanner';
import { ResponsiveContainer } from '../../src/components/ResponsiveContainer';
import { Screen } from '../../src/components/Screen';
import { useNetwork } from '../../src/hooks/useNetwork';
import { useOrientation } from '../../src/hooks/useOrientation';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type FormData = z.infer<typeof schema>;

export default function LoginScreen() {
  const login = useAuthStore((s) => s.login);
  const isLoading = useAuthStore((s) => s.isLoading);
  const { isConnected } = useNetwork();
  const { isLandscape } = useOrientation();
  const [submitting, setSubmitting] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: FormData) => {
    if (!isConnected) {
      Alert.alert('Offline', 'Connect to the internet to sign in.');
      return;
    }
    setSubmitting(true);
    try {
      await login(data);
      router.replace('/(tabs)');
    } catch (err) {
      Alert.alert('Login failed', err instanceof Error ? err.message : 'Try again');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <OfflineBanner visible={!isConnected} />
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            paddingVertical: isLandscape ? 24 : 48,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <ResponsiveContainer>
            <Text className="mb-2 text-3xl font-bold text-slate-900">Welcome back</Text>
            <Text className="mb-8 text-slate-500">Sign in to continue learning</Text>

            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormInput
                  label="Email"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  error={errors.email?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormInput
                  label="Password"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  secureTextEntry
                  error={errors.password?.message}
                />
              )}
            />

            <Pressable
              onPress={handleSubmit(onSubmit)}
              disabled={isLoading || submitting}
              className="mt-2 rounded-xl bg-primary-600 py-4 active:opacity-80"
            >
              <Text className="text-center text-base font-semibold text-white">
                {submitting ? 'Signing in...' : 'Sign In'}
              </Text>
            </Pressable>

            <Pressable className="mt-6 flex-row justify-center">
              <Text className="text-slate-500">No account? </Text>
              <Link href="/(auth)/register" asChild>
                <Pressable>
                  <Text className="font-semibold text-primary-600">Register</Text>
                </Pressable>
              </Link>
            </Pressable>
          </ResponsiveContainer>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
