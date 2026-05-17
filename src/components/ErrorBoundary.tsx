import React, { Component, type ReactNode } from 'react';
import { View, Text, Pressable } from 'react-native';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <View className="flex-1 items-center justify-center bg-slate-50 px-6">
          <Text className="mb-2 text-lg font-semibold text-slate-800">
            Unexpected error
          </Text>
          <Text className="mb-6 text-center text-slate-500">{this.state.message}</Text>
          <Pressable
            onPress={this.handleReset}
            className="rounded-xl bg-primary-600 px-6 py-3"
          >
            <Text className="font-semibold text-white">Try Again</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}
