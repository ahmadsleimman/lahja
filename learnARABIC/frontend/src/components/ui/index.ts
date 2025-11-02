/**
 * UI Components Export Index
 * Centralized export file for all reusable UI components
 */

// Import all components
import Button from './Button';
import Input from './Input';
import Card from './Card';
import { default as ErrorBoundaryDefault } from './ErrorBoundary';
import { 
  LoadingSpinner, 
  LoadingSkeleton, 
  LoadingOverlay, 
  LoadingState 
} from './Loading';
import { 
  NotificationProvider as NotificationProviderComponent, 
  useNotification 
} from './NotificationProvider';

// Re-export individual components
export { Button, Input, Card };
export { LoadingSpinner, LoadingSkeleton, LoadingOverlay, LoadingState };
export { NotificationProviderComponent as NotificationProvider, useNotification };
export { ErrorBoundaryDefault as ErrorBoundary };

// Component Groups for convenience
export const FormComponents = {
  Button,
  Input
} as const;

export const LayoutComponents = {
  Card,
  LoadingSpinner,
  LoadingSkeleton,
  LoadingOverlay,
  ErrorBoundary: ErrorBoundaryDefault
} as const;

export const SystemComponents = {
  NotificationProvider: NotificationProviderComponent,
  ErrorBoundary: ErrorBoundaryDefault,
  LoadingState
} as const;

// Loading components grouped together
export const Loading = {
  Spinner: LoadingSpinner,
  Skeleton: LoadingSkeleton,
  Overlay: LoadingOverlay,
  State: LoadingState
} as const;